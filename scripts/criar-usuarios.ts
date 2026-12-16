/**
 * Cria os usuários de teste. As senhas são sorteadas e guardadas só num arquivo local,
 * fora do repositório. Rodar de novo mantém os e-mails e as senhas do arquivo.
 */
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { carregarAmbiente, clienteDoServidor, variavel } from "./ambiente.ts";

const ARQUIVO = ".env.testes";

const USUARIOS = [
  { chave: "ADMIN", email: "admin@pantrex.example", nome: "Ana Duarte", papel: "admin", base_id: "ligados-internos", whatsapp: "11900000001" },
  { chave: "VENDEDOR", email: "vendedor@pantrex.example", nome: "Rafael Moura", papel: "vendedor", base_id: "ligados-internos", whatsapp: "11900000002" },
  { chave: "VENDEDOR2", email: "vendedora@pantrex.example", nome: "Júlia Prado", papel: "vendedor", base_id: "parceiros-a", whatsapp: "11900000003" },
];

if (!existsSync(ARQUIVO)) {
  const linhas = USUARIOS.flatMap(({ chave, email }) => [
    `${chave}_EMAIL=${email}`,
    `${chave}_SENHA=${randomBytes(9).toString("base64url")}`,
  ]);
  writeFileSync(ARQUIVO, linhas.join("\n") + "\n");
  console.log(`Senhas novas gravadas em ${ARQUIVO}`);
}
carregarAmbiente();
const banco = clienteDoServidor();

const { data: lista, error } = await banco.auth.admin.listUsers({ perPage: 1000 });
if (error) throw new Error(error.message);

for (const { chave, nome, papel, base_id, whatsapp } of USUARIOS) {
  const email = variavel(`${chave}_EMAIL`);
  const password = variavel(`${chave}_SENHA`);
  const existente = lista.users.find((u) => u.email === email);
  const r = existente
    ? await banco.auth.admin.updateUserById(existente.id, { password })
    : await banco.auth.admin.createUser({ email, password, email_confirm: true });
  if (r.error) throw new Error(r.error.message);
  const perfil = await banco.from("perfis").upsert({ id: r.data.user.id, email, nome, papel, base_id, whatsapp, ativo: true });
  if (perfil.error) throw new Error(perfil.error.message);
  console.log(`${papel}: ${email}`);
}

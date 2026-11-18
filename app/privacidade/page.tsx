import Link from 'next/link';
export default function Page() {
  return (
    <main className="legal-page">
      <Link href="/">← Creator Platform</Link>
      <h1>Privacidade na demonstração</h1>
      <p>
        Esta versão local foi preparada para dados fictícios. Não cadastre dados reais de clientes,
        parceiros ou criadores.
      </p>
      <p>
        Contas de demonstração guardam nome, e-mail e hash de senha no arquivo local
        .demo/data.json. Sessões usam cookies e tokens com expiração de oito horas. Não há
        analytics, IA, e-mails, redes sociais ou pagamentos ativos na demonstração.
      </p>
      <p>
        Links de submissão são informados pelo usuário. Ao abri-los, você acessa um site externo com
        suas próprias condições.
      </p>
      <p>
        Antes do piloto real, o titular deverá definir contato de privacidade, responsáveis, bases
        legais, retenção, exportação e exclusão, contratos com provedores e política revisada. Este
        aviso não representa política jurídica aprovada nem conformidade integral com a LGPD.
      </p>
    </main>
  );
}

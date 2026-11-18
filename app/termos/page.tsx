import Link from 'next/link';
export default function Page() {
  return (
    <main className="legal-page">
      <Link href="/">← Creator Platform</Link>
      <h1>Termos da demonstração local</h1>
      <p>
        O software é um protótipo em desenvolvimento para testar o fluxo de campanhas com dados
        sintéticos. Não há oferta de assinatura comercial, cobrança ou garantia de disponibilidade
        nesta versão.
      </p>
      <p>
        Os nomes, campanhas, preços propostos e limites estão em validação. O uso comercial, acesso
        de terceiros e tratamento de dados reais dependem de revisão técnica, contratual e jurídica
        pelo titular.
      </p>
      <p>
        A titularidade e a licença de distribuição do código serão definidas pelo fundador. Nenhuma
        licença pública foi concedida nesta entrega.
      </p>
    </main>
  );
}

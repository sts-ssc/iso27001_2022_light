import Head from "next/head";
import "../styles/assessment.css";

export default function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>ISO 27001 Self-Assessment Light</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/signet.svg" type="image/svg+xml" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

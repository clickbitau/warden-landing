import './globals.css';

export const metadata = {
  title: 'WardenOS — the router OS you cannot lock yourself out of',
  description: 'WardenOS turns a spare PC or mini PC into a powerful router with guest Wi-Fi, parental controls, ad blocking and VPN.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300..700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

import "./globals.css";

export const metadata = {
  title: "Divisional Secretariat Permit System",
  description: "Online permit application system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}


import "./globals.css";
import GoogleOAuthProviderWrapper from "./GoogleOAuthProviderWrapper";

export const metadata = {
  title: "Divisional Secretariat Permit System",
  description: "Online permit application system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <GoogleOAuthProviderWrapper>
          {children}
        </GoogleOAuthProviderWrapper>
      </body>
    </html>
  );
}

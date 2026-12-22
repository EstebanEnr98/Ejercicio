import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Casa.Fuerte — movimiento a tu ritmo",
  description: "Rutinas informativas para entrenar en casa con seguridad, equipo real y progreso propio.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}

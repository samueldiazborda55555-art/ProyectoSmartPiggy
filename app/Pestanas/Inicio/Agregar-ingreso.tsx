import { Redirect } from "expo-router";

export default function AgregarIngreso() {
  return (
    <Redirect
      href={
        "/Pestanas/Categorias/Agregar-ingreso" as any
      }
    />
  );
}
export type ApiOk<T> = { ok: true; data: T };
export type ApiError = {
  ok: false;
  error: { codigo: string; mensaje: string };
};
export type ApiRespuesta<T> = ApiOk<T> | ApiError;

export function ok<T>(data: T): ApiOk<T> {
  return { ok: true, data };
}

export function fail(
  codigo: string,
  mensaje: string,
): ApiError {
  return { ok: false, error: { codigo, mensaje } };
}

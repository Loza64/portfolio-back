export type ErrorMessage = string | string[] | Record<string, string | string[]>;

const DEFAULT_MESSAGES: Record<number, string> = {
  400: 'Solicitud inválida.',
  401: 'No autorizado.',
  404: 'El recurso solicitado no existe.',
  409: 'La solicitud entra en conflicto con el estado actual del recurso.',
  413: 'La solicitud excede el tamaño máximo permitido.',
  415: 'Tipo de contenido no soportado.',
  429: 'Demasiadas solicitudes. Intenta de nuevo en un momento.',
  503: 'Servicio no disponible. Intenta de nuevo más tarde.',
};

export const defaultMessage = (status: number): string =>
  DEFAULT_MESSAGES[status] ?? (status >= 500 ? 'Error interno' : DEFAULT_MESSAGES[400]);

export const toFieldMessages = (errors: Record<string, string[]>): Record<string, string | string[]> =>
  Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => {
      const unique = [...new Set(messages)];
      return [field, unique.length === 1 ? unique[0] : unique];
    }),
  );

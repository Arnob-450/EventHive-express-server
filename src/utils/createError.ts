 export const createError = (
  message: string,
  statusCode: number,
  errors?: { field: string; message: string }[],
) => {
  return Object.assign(new Error(message), {
    statusCode,
    errors,
  });
};
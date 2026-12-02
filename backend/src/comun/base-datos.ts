// specs/003-demo-postgresql · La misma API corre sobre SQL Server (local, como en el informe) o PostgreSQL
// (demo pública en Neon). Se elige con DB_TYPE; todo lo que depende del motor vive en este archivo.
import * as dotenv from 'dotenv';

// Los decoradores de las entidades leen el motor al cargarse, antes que ConfigModule: se carga el .env aquí.
dotenv.config({ quiet: true });

export type MotorBD = 'mssql' | 'postgres';
export const MOTOR_BD: MotorBD = process.env.DB_TYPE === 'postgres' ? 'postgres' : 'mssql';
const pg = MOTOR_BD === 'postgres';

/** Fecha y hora: `datetime2` en SQL Server (en PostgreSQL `timestamp` es el equivalente; en SQL Server es otra cosa). */
export const FECHA_HORA = pg ? 'timestamp' : 'datetime2';
/** Texto Unicode: `nvarchar` en SQL Server; en PostgreSQL `varchar` ya es UTF-8. */
export const TEXTO = pg ? 'varchar' : 'nvarchar';

/** Códigos que trae el error: SQL Server usa `number` (su `code` es genérico, «EREQUEST»); PostgreSQL usa `code`. */
const codigos = (e: any): Array<string | number> =>
  [e?.number, e?.driverError?.number, e?.originalError?.info?.number, e?.code, e?.driverError?.code].filter(
    (c) => c !== undefined,
  );

/** Violación del índice único (RN-04): SQL Server 2627/2601, PostgreSQL 23505. */
export function esDuplicado(e: unknown): boolean {
  return codigos(e).some((c) => [2627, 2601, '23505'].includes(c));
}

/** Choque entre transacciones SERIALIZABLE que conviene reintentar: SQL Server 1205, PostgreSQL 40001/40P01. */
export function esConflictoConcurrencia(e: unknown): boolean {
  return codigos(e).some((c) => [1205, '40001', '40P01'].includes(c));
}

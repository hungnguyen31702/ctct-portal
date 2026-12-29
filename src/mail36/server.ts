import { getPayload } from 'payload'
import config from '@payload-config'
let setup: Promise<unknown> | undefined
export async function mailbox() {
  const db = await getPayload({ config })
  const pool = db.db.pool
  setup ??= pool
    .query(
      `CREATE SCHEMA IF NOT EXISTS mail283;
 CREATE TABLE IF NOT EXISTS mail283.letters(
 id uuid PRIMARY KEY, receipt text UNIQUE NOT NULL,category text NOT NULL,title text NOT NULL,body text NOT NULL,
 sender text NOT NULL DEFAULT '',contact text NOT NULL DEFAULT '',ext text NOT NULL DEFAULT '',attachment bytea,
 status integer NOT NULL DEFAULT 0,office text NOT NULL DEFAULT '',heading text NOT NULL DEFAULT '',reply text NOT NULL DEFAULT '',private_reply text NOT NULL DEFAULT '',
 visible boolean NOT NULL DEFAULT false,revision integer NOT NULL DEFAULT 1,handler text,
 created timestamptz NOT NULL DEFAULT now(),changed timestamptz NOT NULL DEFAULT now()
 );`,
    )
    .catch((err: unknown) => {
      setup = undefined
      throw err
    })
  await setup
  return pool
}

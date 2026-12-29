BEGIN;

UPDATE "PaymentTerm"
SET
    code = 'net_30',
    name = 'Net 30 Days',
    "dueDays" = 30
WHERE id = '550e8400-e29b-41d4-a716-446655440001';

INSERT INTO "PaymentTerm" (id, code, name, "dueDays")
VALUES
    (gen_random_uuid()::text, 'net_15', 'Net 15 Days', 15),
    (gen_random_uuid()::text, 'due_on_receipt', 'Due on Receipt', 0)
ON CONFLICT (code)
DO UPDATE SET
    name = EXCLUDED.name,
    "dueDays" = EXCLUDED."dueDays";

COMMIT;
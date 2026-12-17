CREATE TABLE IF NOT EXISTS shops (
  slug text PRIMARY KEY, name text NOT NULL, latin text NOT NULL, city text NOT NULL,
  subtitle text NOT NULL, bio text NOT NULL, accent text NOT NULL, cover text NOT NULL,
  password_hash text NOT NULL, enabled boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS products (
  shop text REFERENCES shops(slug), slug text, name text NOT NULL, category text NOT NULL,
  weight numeric(6,2) NOT NULL CHECK (weight > 0), karat integer NOT NULL CHECK (karat BETWEEN 8 AND 24),
  labor integer NOT NULL CHECK (labor BETWEEN 0 AND 100), stock integer NOT NULL CHECK (stock >= 0),
  image text NOT NULL, description text NOT NULL, featured integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true, PRIMARY KEY (shop,slug)
);
CREATE INDEX IF NOT EXISTS product_discovery ON products (category,featured DESC) WHERE visible;
CREATE TABLE IF NOT EXISTS customers (
  shop text REFERENCES shops(slug), id uuid DEFAULT gen_random_uuid(),
  name text NOT NULL, phone text NOT NULL, PRIMARY KEY (shop,id), UNIQUE (shop,phone)
);
CREATE TABLE IF NOT EXISTS orders (
  shop text REFERENCES shops(slug), id uuid DEFAULT gen_random_uuid(), customer uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'review' CHECK (status IN ('review','confirmed','cancelled')),
  total bigint NOT NULL CHECK(total > 0), rate_source jsonb NOT NULL, PRIMARY KEY (shop,id),
  FOREIGN KEY (shop,customer) REFERENCES customers(shop,id)
);
CREATE INDEX IF NOT EXISTS order_latest ON orders (shop,created_at DESC);
CREATE TABLE IF NOT EXISTS order_items (
  shop text NOT NULL, order_id uuid NOT NULL, product text NOT NULL, name text NOT NULL,
  quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 10), unit_price bigint NOT NULL CHECK(unit_price > 0),
  PRIMARY KEY (shop,order_id,product), FOREIGN KEY (shop,order_id) REFERENCES orders(shop,id),
  FOREIGN KEY (shop,product) REFERENCES products(shop,slug)
);
CREATE TABLE IF NOT EXISTS audit (
  shop text REFERENCES shops(slug), id bigserial PRIMARY KEY, actor text NOT NULL,
  action text NOT NULL, details text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_latest ON audit (shop,created_at DESC);
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE products FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS product_read ON products;
CREATE POLICY product_read ON products FOR SELECT USING (visible OR shop = current_setting('zarava.tenant', true));
DROP POLICY IF EXISTS product_insert ON products;
CREATE POLICY product_insert ON products FOR INSERT WITH CHECK (shop = current_setting('zarava.tenant', true));
DROP POLICY IF EXISTS product_update ON products;
CREATE POLICY product_update ON products FOR UPDATE USING (shop = current_setting('zarava.tenant', true)) WITH CHECK (shop = current_setting('zarava.tenant', true));
DO $$
DECLARE tab text;
BEGIN
  FOR tab IN SELECT unnest(ARRAY['customers','orders','order_items','audit']) LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tab);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', tab);
    EXECUTE format('DROP POLICY IF EXISTS tenant_access ON %I', tab);
    EXECUTE format('CREATE POLICY tenant_access ON %I USING (shop = current_setting(''zarava.tenant'',true)) WITH CHECK (shop = current_setting(''zarava.tenant'',true))', tab);
  END LOOP;
END $$;

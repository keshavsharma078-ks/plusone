CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  host_id INT REFERENCES users(id) ON DELETE SET NULL,
  host_name TEXT NOT NULL,
  title TEXT NOT NULL,
  vibe TEXT NOT NULL CHECK (vibe IN ('party','chess','wine','culinary','book','game')),
  city TEXT NOT NULL,
  day TEXT NOT NULL,
  time TEXT NOT NULL,
  place TEXT NOT NULL DEFAULT 'Home',
  capacity INT NOT NULL DEFAULT 10 CHECK (capacity BETWEEN 2 AND 200),
  price INT NOT NULL DEFAULT 0 CHECK (price BETWEEN 0 AND 100000),
  alcohol TEXT NOT NULL DEFAULT 'Alcohol-free',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS events_city_idx ON events (lower(city));

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'confirmed',
  ticket TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (event_id, user_id)
);

-- Sample data (only when the table is empty)
INSERT INTO events (title, vibe, city, day, time, place, capacity, price, alcohol, host_name)
SELECT * FROM (VALUES
  ('Rooftop disco, no dress code','party','Mumbai','Sat','9 PM','Rooftop',40,299,'BYOB','Aanya'),
  ('Blitz and chai chess night','chess','Delhi','Fri','7 PM','Living room',12,0,'Alcohol-free','Kabir'),
  ('Five reds, zero snobs','wine','Bengaluru','Sat','6 PM','Balcony',10,799,'Wine served','Meera'),
  ('Hand-pulled noodles workshop','culinary','Pune','Sun','5 PM','Open kitchen',8,499,'Alcohol-free','Rohan'),
  ('Silent book club and snacks','book','Hyderabad','Wed','7 PM','Terrace',15,0,'Alcohol-free','Zoya'),
  ('Board game chaos night','game','Delhi','Thu','8 PM','Den',14,149,'BYOB','Dev'),
  ('Mocktail house party','party','Jaipur','Sat','8 PM','Garden',30,199,'Alcohol-free','Sana'),
  ('Retro game night','game','Meerut','Sat','7 PM','Living room',12,99,'Alcohol-free','Nisha')
) AS v(title,vibe,city,day,time,place,capacity,price,alcohol,host_name)
WHERE NOT EXISTS (SELECT 1 FROM events);

DROP TABLE IF EXISTS komentar;
DROP TABLE IF EXISTS rezervacija;
DROP TABLE IF EXISTS delovni_cas;
DROP TABLE IF EXISTS barber;
DROP TABLE IF EXISTS storitev;
DROP TABLE IF EXISTS uporabnik;
DROP TYPE IF EXISTS vloga_uporabnika;

CREATE TYPE vloga_uporabnika AS ENUM (
    'stranka',
    'barber',
    'administrator'
    );

CREATE TABLE uporabnik(
    id_uporabnik int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ime varchar(50) NOT NULL,
    priimek varchar(50) NOT NULL,
    email varchar(100) NOT NULL UNIQUE,
    geslo varchar(255) NOT NULL,
    telefon varchar(20),
    vloga vloga_uporabnika NOT NULL
);


CREATE TABLE barber(
    id_barber int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    opis text,
    tk_uporabnik int NOT NULL REFERENCES uporabnik (id_uporabnik) UNIQUE
);

CREATE TABLE storitev(
    id_storitev int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    naziv varchar(100)  NOT NULL,
    opis text,
    cena  numeric(8, 2) NOT NULL CHECK (cena >= 0),
    trajanje_min int NOT NULL CHECK (trajanje_min > 0)
);

CREATE TABLE rezervacija(
    id_rezervacija int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    datum date NOT NULL,
    zacetek time NOT NULL,
    konec time NOT NULL,
    tk_uporabnik  int  NOT NULL REFERENCES uporabnik (id_uporabnik),
    tk_barber int  NOT NULL REFERENCES barber (id_barber),
    tk_storitev int  NOT NULL REFERENCES storitev (id_storitev),
    CHECK (konec > zacetek)
);

CREATE TABLE delovni_cas(
    id_delovni_cas int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dan_v_tednu smallint NOT NULL CHECK (dan_v_tednu BETWEEN 1 AND 7),
    ura_od time NOT NULL,
    ura_do time NOT NULL,
    tk_barber int NOT NULL REFERENCES barber (id_barber),
    CHECK (ura_do > ura_od)
);

CREATE TABLE komentar(
    id_komentar int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ocena smallint CHECK (ocena BETWEEN 1 AND 5),
    besedilo text NOT NULL,
    datum date NOT NULL default CURRENT_DATE,
    tk_barber int  NOT NULL REFERENCES barber (id_barber),
    tk_uporabnik int  NOT NULL REFERENCES uporabnik (id_uporabnik),
    tk_komentar  int REFERENCES komentar (id_komentar)
);

INSERT INTO uporabnik  VALUES
    (DEFAULT,'Rok', 'Golob', 'rok.golob@outlook.com', 'Barber7!Kosa', '040000009', 'barber'),
   (DEFAULT, 'Andraž', 'Kos', 'andraz.kos@gmail.com', 'Frizura9@Luka', '040000010', 'barber'),
   (DEFAULT, 'Nina', 'Kovačič', 'nina.kovacic@gmail.com', 'geslo123', '040000011', 'stranka'),
    (DEFAULT, 'Maja', 'Zupančič', 'maja.zupancic@outlook.com', 'feri2026', '040000012', 'stranka'),
   (DEFAULT, 'Luka', 'Petek', 'luka.petek@gmail.com', 'LukaPetek#1', '040000013', 'stranka'),
   (DEFAULT, 'Anže', 'Turk', 'anze.turk@gmail.com', 'Brada4!Anze', '040000014', 'administrator'),
    (DEFAULT,'Marko', 'Novak', 'marko@gmail.com', 'geslo123', '041123456', 'barber');

INSERT INTO barber VALUES
    (DEFAULT, 'Specializiran za klasične moške frizure.', 1),
    (DEFAULT, 'Izkušen pri fade frizurah in prehodih.', 2),
    (DEFAULT,'Specialist za fade striženje.',7);

INSERT INTO storitev VALUES
    (DEFAULT, 'Moško striženje', 'Klasično striženje s škarjami ali strojčkom.', 18.00, 30),
    (DEFAULT, 'Fade striženje', 'Natančen prehod med različnimi dolžinami las.', 22.00, 40),
    (DEFAULT, 'Urejanje brade', 'Oblikovanje in krajšanje brade.', 12.00, 20),
    (DEFAULT, 'Striženje in brada', 'Striženje las in oblikovanje brade.', 28.00, 50),
    (DEFAULT, 'Klasično britje', 'Britje z britvijo in toplo brisačo.', 16.00, 30),
    (DEFAULT, 'Otroško striženje', 'Striženje za otroke.', 14.00, 25),
    (DEFAULT, 'Pranje in striženje', 'Pranje las in moško striženje.', 21.00, 35);

INSERT INTO rezervacija VALUES
    (DEFAULT, '2026-11-02', '09:00', '09:30', 3, 1, 1),
    (DEFAULT, '2026-11-02', '10:00', '10:40', 4, 2, 2),
    (DEFAULT, '2026-11-02', '11:00', '11:20', 5, 1, 3),
    (DEFAULT, '2026-12-03', '09:30', '10:20', 3, 2, 4),
    (DEFAULT, '2026-12-03', '10:30', '11:00', 5, 1, 5);

INSERT INTO delovni_cas VALUES
    (DEFAULT, 1, '08:00', '16:00', 1), --Rok--
    (DEFAULT, 2, '08:00', '16:00', 1),
    (DEFAULT, 3, '08:00', '16:00', 1),
    (DEFAULT, 4, '08:00', '16:00', 1),
    (DEFAULT, 5, '08:00', '16:00', 1),

    (DEFAULT, 1, '09:00', '17:00', 2), --Andraž--
    (DEFAULT, 2, '09:00', '17:00', 2),
    (DEFAULT, 3, '10:00', '18:00', 2),
    (DEFAULT, 4, '09:00', '17:00', 2),
    (DEFAULT, 5, '08:00', '13:00', 2),

    (DEFAULT,1, '09:00', '17:00', 3), --Marko--
    (DEFAULT,2, '09:00', '17:00', 3),
    (DEFAULT,3, '09:00', '17:00', 3),
    (DEFAULT,4, '09:00', '17:00', 3),
    (DEFAULT,5, '09:00', '17:00', 3),
    (DEFAULT,6, '09:00', '17:00', 3);

INSERT INTO komentar VALUES
    (DEFAULT,5, 'Zelo natančno striženje in prijazen pristop.', '2026-10-10', 1, 3, NULL),
    (DEFAULT,4, 'S striženjem sem zadovoljen, priporočam.', '2026-10-11', 2, 4, NULL),
    (DEFAULT,5, 'Brada je bila lepo oblikovana.', '2026-10-12', 1, 5, NULL),
    (DEFAULT,5, 'Odličen rezultat in prijetno vzdušje.', '2026-10-13', 2, 3, NULL),
    (DEFAULT,4, 'Dobra storitev, zagotovo se še vrnem.', '2026-10-14', 1, 4, NULL);

SELECT *
FROM uporabnik;

SELECT *
FROM barber;

SELECT *
FROM storitev;

SELECT *
FROM delovni_cas;

SELECT *
FROM rezervacija;

SELECT *
FROM komentar;

UPDATE uporabnik
SET geslo = '$2y$12$m/CH2MjCzdwZN2AXmpnJQ.d.AzPYdIxMN6Rlx8grEq28.zNsapNdC'
WHERE email = 'anze.turk@gmail.com';
-- =============================================
-- CURRICULUM DATABASE SCHEMA
-- Maharashtra Board - Standards 9 & 10
-- =============================================

-- 1. Create standards table
create table if not exists standards (
    id serial primary key,
    name text not null,  -- e.g., "9th", "10th"
    created_at timestamptz default now()
);

-- 2. Create subjects table
create table if not exists subjects (
    id serial primary key,
    standard_id int references standards(id) on delete cascade,
    medium text not null check (medium in ('english', 'marathi')),
    name text not null,  -- Subject name (native to medium)
    sequence int not null,  -- Order of subject in curriculum
    created_at timestamptz default now()
);

-- 3. Create lessons table
create table if not exists lessons (
    id serial primary key,
    subject_id int references subjects(id) on delete cascade,
    unit_name text,  -- Optional unit grouping (e.g., "Unit 1", "Part-I")
    name text not null,  -- Lesson name (native to medium)
    lesson_type text,  -- e.g., "Poem", "Sthulvachan", etc.
    sequence int not null,  -- Order of lesson within subject
    created_at timestamptz default now()
);

-- Create indexes for performance
create index if not exists idx_subjects_standard on subjects(standard_id);
create index if not exists idx_lessons_subject on lessons(subject_id);

-- =============================================
-- SEED DATA: Standards
-- =============================================

insert into standards (name) values ('9th') on conflict do nothing;
insert into standards (name) values ('10th') on conflict do nothing;


-- #############################################
-- 9TH STANDARD CURRICULUM
-- #############################################

-- =============================================
-- 9TH - ENGLISH MEDIUM CURRICULUM
-- =============================================

-- Subject 1: English (Kumarbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'English', 1 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Unit 1', 'Life', 'Poem', 1),
    ('Unit 1', 'A Synopsis— The Swiss Family Robinson', null, 2),
    ('Unit 1', 'Have you ever seen...?', 'Poem', 3),
    ('Unit 1', 'Have you thought of the verb ''have'' ...', null, 4),
    ('Unit 1', 'The Necklace', null, 5),
    ('Unit 2', 'Invictus', 'Poem', 6),
    ('Unit 2', 'A True Story of Sea Turtles', null, 7),
    ('Unit 2', 'Somebody''s Mother', 'Poem', 8),
    ('Unit 2', 'The Fall of Troy', null, 9),
    ('Unit 2', 'Autumn', 'Poem', 10),
    ('Unit 2', 'The Past in the Present', null, 11),
    ('Unit 3', 'Silver', 'Poem', 12),
    ('Unit 3', 'Reading Works of Art', null, 13),
    ('Unit 3', 'The Road Not Taken', 'Poem', 14),
    ('Unit 3', 'How the First Letter was Written', null, 15),
    ('Unit 3', 'Great Scientists', null, 16),
    ('Unit 4', 'Please Listen!', 'Poem', 17),
    ('Unit 4', 'The Storyteller', null, 18),
    ('Unit 4', 'Intellectual Rubbish', null, 19),
    ('Unit 4', 'My Financial Career', null, 20),
    ('Unit 4', 'Tansen', null, 21)
) as data(unit, lesson, type, seq)
where s.name = 'English' and s.medium = 'english' and st.name = '9th';

-- Subject 2: Marathi (Aksharbharati - Second Language)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Marathi', 2 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Sarvatmaka Shivsundara', 'Prayer', 1),
    ('Santvani (Bheravi / Santkrupa Zali)', null, 2),
    ('''Beta, Me Aikato Ahe''', null, 3),
    ('G. P. cha Baug', 'Sthulvachan', 4),
    ('Vyayamache Mahatva', 'Poem', 5),
    ('Olympic Vertulacha Gopha', null, 6),
    ('Divyaachya Shodhat', null, 7),
    ('Sakhuaaji', null, 8),
    ('Ujala Ganesh', 'Poem', 9),
    ('Kulup', null, 10),
    ('Aabhalatilya Paulvata', null, 11),
    ('Punha Ekda', 'Poem', 12),
    ('Moto Hotalelya Mulano', 'Sthulvachan', 13),
    ('Aadarshwadi Mulgaonkar', null, 14),
    ('Niste', 'Poem', 15),
    ('''Maazi Shala''', null, 16)
) as data(lesson, type, seq)
where s.name = 'Marathi' and s.medium = 'english' and st.name = '9th';

-- Subject 3: Hindi (Lokbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Hindi', 3 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Unit 1', 'Chandani Raat', null, 1),
    ('Unit 1', 'Billi ka Bilungda', null, 2),
    ('Unit 1', 'Kabir', 'Purak Pathan', 3),
    ('Unit 1', 'Kitabein', null, 4),
    ('Unit 1', 'Juliya', null, 5),
    ('Unit 1', 'Ae Sakhi', null, 6),
    ('Unit 1', 'Doctor ka Apaharan', null, 7),
    ('Unit 1', 'Veerbhumi', 'Purak Pathan', 8),
    ('Unit 1', 'Vardan Mangunga Nahi', null, 9),
    ('Unit 1', 'Raat ka Chowkidar', null, 10),
    ('Unit 1', 'Nirmanon ke Paavan Yug mein', null, 11),
    ('Unit 2', 'Kah Kavi Ray', null, 12),
    ('Unit 2', 'Jungle', null, 13),
    ('Unit 2', 'Inam', null, 14),
    ('Unit 2', 'Sindhu ka Jal', null, 15),
    ('Unit 2', 'Atit ke Patra', null, 16),
    ('Unit 2', 'Nisarg Vaibhav', null, 17),
    ('Unit 2', 'Shaurya', null, 18),
    ('Unit 2', 'Udan', null, 19),
    ('Unit 2', 'Mere Pitaji', 'Purak Pathan', 20),
    ('Unit 2', 'Aprajeya', null, 21),
    ('Unit 2', 'Swatantrata Gaan', null, 22)
) as data(unit, lesson, type, seq)
where s.name = 'Hindi' and s.medium = 'english' and st.name = '9th';

-- Subject 4: Mathematics
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Mathematics', 4 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Part-I (Algebra)', 'Sets', 1),
    ('Part-I (Algebra)', 'Real Numbers', 2),
    ('Part-I (Algebra)', 'Polynomials', 3),
    ('Part-I (Algebra)', 'Ratio and Proportion', 4),
    ('Part-I (Algebra)', 'Linear Equations in Two Variables', 5),
    ('Part-I (Algebra)', 'Financial Planning', 6),
    ('Part-I (Algebra)', 'Statistics', 7),
    ('Part-II (Geometry)', 'Basic Concepts in Geometry', 8),
    ('Part-II (Geometry)', 'Parallel Lines', 9),
    ('Part-II (Geometry)', 'Triangles', 10),
    ('Part-II (Geometry)', 'Construction of Triangles', 11),
    ('Part-II (Geometry)', 'Quadrilaterals', 12),
    ('Part-II (Geometry)', 'Circle', 13),
    ('Part-II (Geometry)', 'Co-ordinate Geometry', 14),
    ('Part-II (Geometry)', 'Trigonometry', 15),
    ('Part-II (Geometry)', 'Surface Area and Volume', 16)
) as data(unit, lesson, seq)
where s.name = 'Mathematics' and s.medium = 'english' and st.name = '9th';

-- Subject 5: Science and Technology
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Science and Technology', 5 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Laws of Motion', 1),
    ('Work and Energy', 2),
    ('Current Electricity', 3),
    ('Measurement of Matter', 4),
    ('Acids, Bases and Salts', 5),
    ('Classification of Plants', 6),
    ('Energy Flow in an Ecosystem', 7),
    ('Useful and Harmful Microbes', 8),
    ('Environmental Management', 9),
    ('Information Communication Technology (ICT)', 10),
    ('Reflection of Light', 11),
    ('Study of Sound', 12),
    ('Carbon: An Important Element', 13),
    ('Substances in Common Use', 14),
    ('Life Processes in Living Organisms', 15),
    ('Heredity and Variation', 16),
    ('Introduction to Biotechnology', 17),
    ('Observing Space: Telescopes', 18)
) as data(lesson, seq)
where s.name = 'Science and Technology' and s.medium = 'english' and st.name = '9th';

-- Subject 6: History and Political Science
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'History and Political Science', 6 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('History', 'Sources of History', 1),
    ('History', 'India: Events after 1960', 2),
    ('History', 'India''s Internal Challenges', 3),
    ('History', 'Economic Development', 4),
    ('History', 'Education', 5),
    ('History', 'Empowerment of Women and other Weaker Sections', 6),
    ('History', 'Science and Technology', 7),
    ('History', 'Industry and Trade', 8),
    ('History', 'Changing Life: Part 1', 9),
    ('History', 'Changing Life: Part 2', 10),
    ('Political Science', 'Post World War Political Developments', 11),
    ('Political Science', 'India''s Foreign Policy', 12),
    ('Political Science', 'India''s Defence System', 13),
    ('Political Science', 'The United Nations', 14),
    ('Political Science', 'India and other Countries', 15)
) as data(unit, lesson, seq)
where s.name = 'History and Political Science' and s.medium = 'english' and st.name = '9th';

-- Subject 7: Geography
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Geography', 7 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Distributional Maps', 1),
    ('Endogenetic Movements', 2),
    ('Exogenetic Movements Part-1', 3),
    ('Exogenetic Movements Part-2', 4),
    ('Precipitation', 5),
    ('The Properties of Sea Water', 6),
    ('International Date Line', 7),
    ('Introduction to Economics', 8),
    ('Trade', 9),
    ('Urbanisation', 10),
    ('Transport and Communication', 11),
    ('Tourism', 12)
) as data(lesson, seq)
where s.name = 'Geography' and s.medium = 'english' and st.name = '9th';


-- =============================================
-- 9TH - MARATHI MEDIUM CURRICULUM (मराठी माध्यम)
-- =============================================

-- Subject 1: मराठी (कुमारभारती)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'मराठी', 1 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('वंद्य ''वंदे मातरम्''', 'गीत', 1),
    ('संतवाणी: (अ) जैसा वृक्ष नेणे (ब) धरी रे हरिचे पाय', null, 2),
    ('''बेटा, मी ऐकतो आहे''', null, 3),
    ('जी. आय. पी. रेल्वे', 'स्थूलवाचन', 4),
    ('व्यायामाचे महत्त्व', 'कविता', 5),
    ('ऑलिंपिक वर्तुळांचा गोफ', null, 6),
    ('दिव्याच्या शोधात', null, 7),
    ('सखूआजी', null, 8),
    ('उजाड उघडे माळरानही', 'कविता', 9),
    ('कुलूप', null, 10),
    ('आभाळातील पाऊलवाटा', null, 11),
    ('पुन्हा एकदा', 'कविता', 12),
    ('मोठ्या होत असलेल्या मुलांनो', 'स्थूलवाचन', 13),
    ('आदर्शवादी मूळगावकर', null, 14),
    ('निरोप', 'कविता', 15),
    ('वनवासी', 'कविता', 16),
    ('ऑलिम्पिकची कथा', null, 17),
    ('हसरे दुःख', null, 18),
    ('प्रीतम', null, 19),
    ('आपले जगणे आपली ओळख', null, 20),
    ('विश्वकोश', 'स्थूलवाचन', 21)
) as data(lesson, type, seq)
where s.name = 'मराठी' and s.medium = 'marathi' and st.name = '9th';

-- Subject 2: हिंदी (लोकभारती)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'हिंदी', 2 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('पहिली इकाई', 'चाँदनी रात', null, 1),
    ('पहिली इकाई', 'बिल्ली का बिलौंगड़ा', null, 2),
    ('पहिली इकाई', 'कबीर', 'पूरक पाठन', 3),
    ('पहिली इकाई', 'किताबें', null, 4),
    ('पहिली इकाई', 'जूलिया', null, 5),
    ('पहिली इकाई', 'ऐ सखी', null, 6),
    ('पहिली इकाई', 'डॉक्टर का अपहरण', null, 7),
    ('पहिली इकाई', 'वीरभूमि', 'पूरक पाठन', 8),
    ('पहिली इकाई', 'वरदान माँगूँगा नहीं', null, 9),
    ('पहिली इकाई', 'रात का चौकीदार', null, 10),
    ('पहिली इकाई', 'निर्मानों के पावन युग में', null, 11),
    ('दुसरी इकाई', 'कह कवि राय', null, 12),
    ('दुसरी इकाई', 'जंगल', null, 13),
    ('दुसरी इकाई', 'इनाम', null, 14),
    ('दुसरी इकाई', 'सिंधु का जल', null, 15),
    ('दुसरी इकाई', 'अतीत के पात्र', null, 16),
    ('दुसरी इकाई', 'निसर्ग वैभव', null, 17),
    ('दुसरी इकाई', 'शौर्य', null, 18),
    ('दुसरी इकाई', 'उडान', null, 19),
    ('दुसरी इकाई', 'मेरे पिताजी', 'पूरक पाठन', 20),
    ('दुसरी इकाई', 'अपराजेय', null, 21),
    ('दुसरी इकाई', 'स्वतंत्रता गान', null, 22)
) as data(unit, lesson, type, seq)
where s.name = 'हिंदी' and s.medium = 'marathi' and st.name = '9th';

-- Subject 3: English (Third Language for Marathi Medium)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'English', 3 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Walk a Little Slower', 'Poem', 1),
    ('The Fun they Had', null, 2),
    ('Hope is the Thing with Feathers', 'Poem', 3),
    ('The Story of Tea', null, 4),
    ('The Necklace', null, 5),
    ('Comparisons', 'Poem', 6),
    ('Helen Keller and Anne Sullivan', null, 7),
    ('Mark Twain', null, 8),
    ('A Play', null, 9),
    ('Coromandel Fishers', 'Poem', 10),
    ('The Fall of Troy', null, 11),
    ('To a Butterfly', 'Poem', 12),
    ('Think Before You Speak!', null, 13)
) as data(lesson, type, seq)
where s.name = 'English' and s.medium = 'marathi' and st.name = '9th';

-- Subject 4: गणित
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'गणित', 4 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('भाग-१ (बीजगणित)', 'संच', 1),
    ('भाग-१ (बीजगणित)', 'वास्तव संख्या', 2),
    ('भाग-१ (बीजगणित)', 'बहुपदी', 3),
    ('भाग-१ (बीजगणित)', 'गुणोत्तर व प्रमाण', 4),
    ('भाग-१ (बीजगणित)', 'दोन चलांतील रेषीय समीकरणे', 5),
    ('भाग-१ (बीजगणित)', 'अर्थनियोजन', 6),
    ('भाग-१ (बीजगणित)', 'सांख्यिकी', 7),
    ('भाग-२ (भूमिती)', 'भूमितीतील मूलभूत संबोध', 8),
    ('भाग-२ (भूमिती)', 'समांतर रेषा', 9),
    ('भाग-२ (भूमिती)', 'त्रिकोण', 10),
    ('भाग-२ (भूमिती)', 'त्रिकोण रचना', 11),
    ('भाग-२ (भूमिती)', 'चौकोन', 12),
    ('भाग-२ (भूमिती)', 'वर्तुळ', 13),
    ('भाग-२ (भूमिती)', 'निर्देशक भूमिती', 14),
    ('भाग-२ (भूमिती)', 'त्रिकोणमिती', 15),
    ('भाग-२ (भूमिती)', 'पृष्ठफळ व घनफळ', 16)
) as data(unit, lesson, seq)
where s.name = 'गणित' and s.medium = 'marathi' and st.name = '9th';

-- Subject 5: विज्ञान आणि तंत्रज्ञान
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'विज्ञान आणि तंत्रज्ञान', 5 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('गतीचे नियम', 1),
    ('कार्य आणि ऊर्जा', 2),
    ('धारा विद्युत', 3),
    ('द्रव्याचे मोजमाप', 4),
    ('आम्ल, आम्लारी व क्षार', 5),
    ('वनस्पतींचे वर्गीकरण', 6),
    ('परिसंस्थेतील ऊर्जा प्रवाह', 7),
    ('उपयुक्त व उपद्रवी सूक्ष्मजीव', 8),
    ('पर्यावरणीय व्यवस्थापन', 9),
    ('माहिती संप्रेषण तंत्रज्ञान : प्रगतीची नवी दिशा', 10),
    ('प्रकाशाचे परावर्तन', 11),
    ('ध्वनीचा अभ्यास', 12),
    ('कार्बन : एक महत्त्वाचे मूलद्रव्य', 13),
    ('पदार्थ : आपल्या वापरातील', 14),
    ('सजीवांतील जीवनप्रक्रिया', 15),
    ('अनुवंशिकता व परिवर्तन', 16),
    ('जैवतंत्रज्ञानाची ओळख', 17),
    ('अवकाश निरीक्षण : दुर्बीण', 18)
) as data(lesson, seq)
where s.name = 'विज्ञान आणि तंत्रज्ञान' and s.medium = 'marathi' and st.name = '9th';

-- Subject 6: इतिहास व राज्यशास्त्र
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'इतिहास व राज्यशास्त्र', 6 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('इतिहास', 'इतिहासाची साधने', 1),
    ('इतिहास', 'भारत : १९६० नंतरच्या घडामोडी', 2),
    ('इतिहास', 'भारतापुढील अंतर्गत आव्हाने', 3),
    ('इतिहास', 'आर्थिक विकास', 4),
    ('इतिहास', 'शैक्षणिक वाटचाल', 5),
    ('इतिहास', 'महिला व अन्य दुर्बल घटकांचे सक्षमीकरण', 6),
    ('इतिहास', 'विज्ञान व तंत्रज्ञान', 7),
    ('इतिहास', 'उद्योग व व्यापार', 8),
    ('इतिहास', 'बदलते जीवन : भाग १', 9),
    ('इतिहास', 'बदलते जीवन : भाग २', 10),
    ('राज्यशास्त्र', 'महायुद्धोत्तर राजकीय घडामोडी', 11),
    ('राज्यशास्त्र', 'भारताचे परराष्ट्र धोरण', 12),
    ('राज्यशास्त्र', 'भारताची सुरक्षा व्यवस्था', 13),
    ('राज्यशास्त्र', 'संयुक्त राष्ट्रे', 14),
    ('राज्यशास्त्र', 'भारत व अन्य देश', 15)
) as data(unit, lesson, seq)
where s.name = 'इतिहास व राज्यशास्त्र' and s.medium = 'marathi' and st.name = '9th';

-- Subject 7: भूगोल
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'भूगोल', 7 from standards where name = '9th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('वितरणाचे नकाशे', 1),
    ('अंतर्गत हालचाली', 2),
    ('बाह्यप्रक्रिया : भाग १', 3),
    ('बाह्यप्रक्रिया : भाग २', 4),
    ('वृष्टी', 5),
    ('सागरजलाचे गुणधर्म', 6),
    ('आंतरराष्ट्रीय वाररेषा', 7),
    ('अर्थशास्त्राची ओळख', 8),
    ('व्यापार', 9),
    ('नागरीकरण', 10),
    ('वाहतूक व संदेशवहन', 11),
    ('पर्यटन', 12)
) as data(lesson, seq)
where s.name = 'भूगोल' and s.medium = 'marathi' and st.name = '9th';


-- #############################################
-- 10TH STANDARD CURRICULUM
-- #############################################

-- =============================================
-- 10TH - ENGLISH MEDIUM CURRICULUM
-- =============================================

-- Subject 1: English (Kumarbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'English', 1 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Unit 1', 'Where the Mind is Without Fear', 'Poem', 1),
    ('Unit 1', 'The Thief''s Story', null, 2),
    ('Unit 1', 'On Wings of Courage', null, 3),
    ('Unit 1', 'All the World''s a Stage', 'Poem', 4),
    ('Unit 1', 'Joan of Arc', null, 5),
    ('Unit 1', 'The Alchemy of Nature', null, 6),
    ('Unit 2', 'Animals', 'Poem', 7),
    ('Unit 2', 'Three Questions', null, 8),
    ('Unit 2', 'Connecting the Dots', null, 9),
    ('Unit 2', 'The Pulley', 'Poem', 10),
    ('Unit 2', 'Let''s March', null, 11),
    ('Unit 2', 'Science and Spirituality', null, 12),
    ('Unit 3', 'Night of the Scorpion', 'Poem', 13),
    ('Unit 3', 'The Night I Met Einstein', null, 14),
    ('Unit 3', 'Stephen Hawking', null, 15),
    ('Unit 3', 'The Will to Win', 'Poem', 16),
    ('Unit 3', 'Unbeatable Super Mom - Mary Kom', null, 17),
    ('Unit 3', 'The Concert', null, 18),
    ('Unit 4', 'A Thing of Beauty is a Joy For Ever', 'Poem', 19),
    ('Unit 4', 'The Luncheon', null, 20),
    ('Unit 4', 'World Heritage', null, 21),
    ('Unit 4', 'The Height of the Ridiculous', 'Poem', 22),
    ('Unit 4', 'The Old Man and The Sea: Book Review', null, 23),
    ('Unit 4', 'The Gift of the Magi', null, 24)
) as data(unit, lesson, type, seq)
where s.name = 'English' and s.medium = 'english' and st.name = '10th';

-- Subject 2: Marathi (Aksharbharati - Second Language)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Marathi', 2 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Tu Buddhi De', 'Prayer', 1),
    ('Santvani: (A) Ankila Mi Das Tuza (B) Yogi Sarvakal Sukhdata', null, 2),
    ('Shal', null, 3),
    ('Upas', null, 4),
    ('Don Divas', 'Poem', 5),
    ('Chudivala', null, 6),
    ('Footprints', null, 7),
    ('Urja Shakticha Jagar', null, 8),
    ('Aukat', 'Sthulvachan', 9),
    ('Rang Sahityache', null, 10),
    ('Jungle Diary', null, 11),
    ('Rang Maze Vegale', 'Poem', 12),
    ('Hirva Zhad', 'Poem', 13),
    ('Kale Kes', null, 14),
    ('Khod Aanki Thoda', 'Poem', 15),
    ('Swapn Karu Sakar', 'Poem', 16),
    ('Vyutpatti Kosh', 'Sthulvachan', 17)
) as data(lesson, type, seq)
where s.name = 'Marathi' and s.medium = 'english' and st.name = '10th';

-- Subject 3: Hindi (Lokbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Hindi', 3 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Unit 1', 'Bharat Mahima', 1),
    ('Unit 1', 'Lakshmi', 2),
    ('Unit 1', 'Kangan', 3),
    ('Unit 1', 'Man (Haiku)', 4),
    ('Unit 1', 'Goa: Jaisa Maine Dekha', 5),
    ('Unit 1', 'Giridhar Nagar', 6),
    ('Unit 1', 'Khula Aakash', 7),
    ('Unit 1', 'Gagangaan', 8),
    ('Unit 1', 'Reedh Ki Haddi', 9),
    ('Unit 1', 'Thes', 10),
    ('Unit 1', 'Krushak Gaan', 11),
    ('Unit 2', 'Barshahi Jalad', 12),
    ('Unit 2', 'Do Laghukathaye', 13),
    ('Unit 2', 'Shram Sadhana', 14),
    ('Unit 2', 'Chhapa', 15),
    ('Unit 2', 'Imandari Ki Pratibhuti', 16),
    ('Unit 2', 'Ham Ab Bhi Jite Hai', 17),
    ('Unit 2', 'Mahila Ashram', 18),
    ('Unit 2', 'Apni Gandha Nahi Bechunga', 19),
    ('Unit 2', 'Jab Tak Zinda Rahun...', 20),
    ('Unit 2', 'Budhi Kaki', 21),
    ('Unit 2', 'Samta Ki Or', 22)
) as data(unit, lesson, seq)
where s.name = 'Hindi' and s.medium = 'english' and st.name = '10th';

-- Subject 4: Mathematics
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Mathematics', 4 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Part-I (Algebra)', 'Linear Equations in Two Variables', 1),
    ('Part-I (Algebra)', 'Quadratic Equations', 2),
    ('Part-I (Algebra)', 'Arithmetic Progression', 3),
    ('Part-I (Algebra)', 'Financial Planning', 4),
    ('Part-I (Algebra)', 'Probability', 5),
    ('Part-I (Algebra)', 'Statistics', 6),
    ('Part-II (Geometry)', 'Similarity', 7),
    ('Part-II (Geometry)', 'Pythagoras Theorem', 8),
    ('Part-II (Geometry)', 'Circle', 9),
    ('Part-II (Geometry)', 'Geometric Constructions', 10),
    ('Part-II (Geometry)', 'Co-ordinate Geometry', 11),
    ('Part-II (Geometry)', 'Trigonometry', 12),
    ('Part-II (Geometry)', 'Mensuration', 13)
) as data(unit, lesson, seq)
where s.name = 'Mathematics' and s.medium = 'english' and st.name = '10th';

-- Subject 5: Science and Technology
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Science and Technology', 5 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Part-1', 'Gravitation', 1),
    ('Part-1', 'Periodic Classification of Elements', 2),
    ('Part-1', 'Chemical Reactions and Equations', 3),
    ('Part-1', 'Effects of Electric Current', 4),
    ('Part-1', 'Heat', 5),
    ('Part-1', 'Refraction of Light', 6),
    ('Part-1', 'Lenses', 7),
    ('Part-1', 'Metallurgy', 8),
    ('Part-1', 'Carbon Compounds', 9),
    ('Part-1', 'Space Missions', 10),
    ('Part-2', 'Heredity and Evolution', 11),
    ('Part-2', 'Life Processes in Living Organisms Part - 1', 12),
    ('Part-2', 'Life Processes in Living Organisms Part - 2', 13),
    ('Part-2', 'Environmental Management', 14),
    ('Part-2', 'Towards Green Energy', 15),
    ('Part-2', 'Animal Classification', 16),
    ('Part-2', 'Introduction to Microbiology', 17),
    ('Part-2', 'Cell Biology and Biotechnology', 18),
    ('Part-2', 'Social Health', 19),
    ('Part-2', 'Disaster Management', 20)
) as data(unit, lesson, seq)
where s.name = 'Science and Technology' and s.medium = 'english' and st.name = '10th';

-- Subject 6: History and Political Science
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'History and Political Science', 6 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('History', 'Historiography: Development in the West', 1),
    ('History', 'Historiography: Indian Tradition', 2),
    ('History', 'Applied History', 3),
    ('History', 'History of Indian Arts', 4),
    ('History', 'Mass Media and History', 5),
    ('History', 'Entertainment and History', 6),
    ('History', 'Sports and History', 7),
    ('History', 'Tourism and History', 8),
    ('History', 'Heritage Management', 9),
    ('Political Science', 'Working of the Constitution', 10),
    ('Political Science', 'The Electoral Process', 11),
    ('Political Science', 'Political Parties', 12),
    ('Political Science', 'Social and Political Movements', 13),
    ('Political Science', 'Challenges faced by Indian Democracy', 14)
) as data(unit, lesson, seq)
where s.name = 'History and Political Science' and s.medium = 'english' and st.name = '10th';

-- Subject 7: Geography
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Geography', 7 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Field Visit', 1),
    ('Location and Extent', 2),
    ('Physiography and Drainage', 3),
    ('Climate', 4),
    ('Natural Vegetation and Wildlife', 5),
    ('Population', 6),
    ('Human Settlements', 7),
    ('Economy and Occupations', 8),
    ('Tourism, Transport and Communication', 9)
) as data(lesson, seq)
where s.name = 'Geography' and s.medium = 'english' and st.name = '10th';


-- =============================================
-- 10TH - MARATHI MEDIUM CURRICULUM (मराठी माध्यम)
-- =============================================

-- Subject 1: मराठी (कुमारभारती)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'मराठी', 1 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('जय जय हे भारत देशा', 'गीत', 1),
    ('बोलतो मराठी', null, 2),
    ('आजी : कुटुंबाचं आगळ', null, 3),
    ('उत्तमलक्षण', 'संतवाणी', 4),
    ('वसंतहृदय चैत्र', null, 5),
    ('बालसाहित्यिका : गिरिजा कीर', null, 6),
    ('गवळण', 'संतवाणी', 7),
    ('वाट पाहताना', null, 8),
    ('आश्वासक चित्र', null, 9),
    ('आप्पांचे पत्र', null, 10),
    ('गोष्ट अरुणिमाची', null, 11),
    ('भरतवाक्य', null, 12),
    ('कराटे', 'स्थूलवाचन', 13),
    ('काळे पाणी', null, 14),
    ('निर्णय', null, 15),
    ('तू झालास मूक', 'कविता', 16),
    ('सोना आणि रत्ना', null, 17),
    ('सर्व विश्वचि व्हावे सुखी', null, 18),
    ('व्युत्पत्ती कोश', 'स्थूलवाचन', 19)
) as data(lesson, type, seq)
where s.name = 'मराठी' and s.medium = 'marathi' and st.name = '10th';

-- Subject 2: हिंदी (लोकभारती)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'हिंदी', 2 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('पहिली इकाई', 'भारत महिमा', 1),
    ('पहिली इकाई', 'लक्ष्मी', 2),
    ('पहिली इकाई', 'कंगन', 3),
    ('पहिली इकाई', 'मन (हाइकू)', 4),
    ('पहिली इकाई', 'गोवा: जैसा मैंने देखा', 5),
    ('पहिली इकाई', 'गिरिधर नगर', 6),
    ('पहिली इकाई', 'खुला आकाश', 7),
    ('पहिली इकाई', 'गंगनयान', 8),
    ('पहिली इकाई', 'रीढ़ की हड्डी', 9),
    ('पहिली इकाई', 'ठेस', 10),
    ('पहिली इकाई', 'कृषक गान', 11),
    ('दुसरी इकाई', 'बरषाही जलद', 12),
    ('दुसरी इकाई', 'दो लघुकथाएँ', 13),
    ('दुसरी इकाई', 'श्रम साधना', 14),
    ('दुसरी इकाई', 'छापा', 15),
    ('दुसरी इकाई', 'ईमानदारी की प्रतिभूति', 16),
    ('दुसरी इकाई', 'हम अब भी जीते हैं', 17),
    ('दुसरी इकाई', 'महिला आश्रम', 18),
    ('दुसरी इकाई', 'अपनी गंध नहीं बेचूँगा', 19),
    ('दुसरी इकाई', 'जब तक जिंदा रहूँ...', 20),
    ('दुसरी इकाई', 'बूढ़ी काकी', 21),
    ('दुसरी इकाई', 'समता की ओर', 22)
) as data(unit, lesson, seq)
where s.name = 'हिंदी' and s.medium = 'marathi' and st.name = '10th';

-- Subject 3: English (Third Language for Marathi Medium)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'English', 3 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Unit 1', 'A Teenager''s Prayer', 'Poem', 1),
    ('Unit 1', 'An Encounter of a Special Kind', null, 2),
    ('Unit 1', 'Basketful of Moonlight', 'Poem', 3),
    ('Unit 1', 'Be SMART', null, 4),
    ('Unit 1', 'His First Flight', null, 5),
    ('Unit 2', 'You Start Dying Slowly...', 'Poem', 6),
    ('Unit 2', 'The Boy who Broke the Bank', null, 7),
    ('Unit 2', 'The Twins', 'Poem', 8),
    ('Unit 2', 'An Epitome of Courage', null, 9),
    ('Unit 2', 'Book Review - Swami and Friends', null, 10),
    ('Unit 2', 'World Heritage', null, 11),
    ('Unit 3', 'If', 'Poem', 12),
    ('Unit 3', 'A Lesson in Life from a Beggar', null, 13),
    ('Unit 3', 'Stopping by Woods on a Snowy Evening', 'Poem', 14),
    ('Unit 3', 'Let''s March', null, 15),
    ('Unit 3', 'The Alchemy of Nature', null, 16),
    ('Unit 4', 'The World is Mine', 'Poem', 17),
    ('Unit 4', 'Bholi', null, 18),
    ('Unit 4', 'O Captain! My Captain!', 'Poem', 19),
    ('Unit 4', 'Unbeatable Super Mom - Mary Kom', null, 20),
    ('Unit 4', 'Joan of Arc', null, 21),
    ('Unit 4', 'A Brave Heart Dedicated to Science and Humanity', null, 22)
) as data(unit, lesson, type, seq)
where s.name = 'English' and s.medium = 'marathi' and st.name = '10th';

-- Subject 4: गणित
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'गणित', 4 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('भाग-१ (बीजगणित)', 'दोन चलांतील रेषीय समीकरणे', 1),
    ('भाग-१ (बीजगणित)', 'वर्गसमीकरणे', 2),
    ('भाग-१ (बीजगणित)', 'अंकगणिती श्रेढी', 3),
    ('भाग-१ (बीजगणित)', 'अर्थनियोजन', 4),
    ('भाग-१ (बीजगणित)', 'संभाव्यता', 5),
    ('भाग-१ (बीजगणित)', 'सांख्यिकी', 6),
    ('भाग-२ (भूमिती)', 'समरूपता', 7),
    ('भाग-२ (भूमिती)', 'पायथागोरसचे प्रमेय', 8),
    ('भाग-२ (भूमिती)', 'वर्तुळ', 9),
    ('भाग-२ (भूमिती)', 'भौमितिक रचना', 10),
    ('भाग-२ (भूमिती)', 'निर्देशक भूमिती', 11),
    ('भाग-२ (भूमिती)', 'त्रिकोणमिती', 12),
    ('भाग-२ (भूमिती)', 'महत्त्वमापन', 13)
) as data(unit, lesson, seq)
where s.name = 'गणित' and s.medium = 'marathi' and st.name = '10th';

-- Subject 5: विज्ञान आणि तंत्रज्ञान
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'विज्ञान आणि तंत्रज्ञान', 5 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('भाग-१', 'गुरुत्वाकर्षण', 1),
    ('भाग-१', 'मूलद्रव्यांचे आवर्ती वर्गीकरण', 2),
    ('भाग-१', 'रासायनिक अभिक्रिया व समीकरणे', 3),
    ('भाग-१', 'विद्युतधारेचे परिणाम', 4),
    ('भाग-१', 'उष्णता', 5),
    ('भाग-१', 'प्रकाशाचे अपवर्तन', 6),
    ('भाग-१', 'भिंगे व त्यांचे उपयोग', 7),
    ('भाग-१', 'धातुविज्ञान', 8),
    ('भाग-१', 'कार्बनी संयुगे', 9),
    ('भाग-१', 'अवकाश मोहिमा', 10),
    ('भाग-२', 'अनुवंशिकता व उत्क्रांती', 11),
    ('भाग-२', 'सजीवांतील जीवनप्रक्रिया - भाग १', 12),
    ('भाग-२', 'सजीवांतील जीवनप्रक्रिया - भाग २', 13),
    ('भाग-२', 'पर्यावरणीय व्यवस्थापन', 14),
    ('भाग-२', 'हरित ऊर्जेच्या दिशेने', 15),
    ('भाग-२', 'प्राण्यांचे वर्गीकरण', 16),
    ('भाग-२', 'ओळख सूक्ष्मजीवशास्त्राची', 17),
    ('भाग-२', 'पेशीविज्ञान व जैवतंत्रज्ञान', 18),
    ('भाग-२', 'सामाजिक आरोग्य', 19),
    ('भाग-२', 'आपत्ती व्यवस्थापन', 20)
) as data(unit, lesson, seq)
where s.name = 'विज्ञान आणि तंत्रज्ञान' and s.medium = 'marathi' and st.name = '10th';

-- Subject 6: इतिहास व राज्यशास्त्र
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'इतिहास व राज्यशास्त्र', 6 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('इतिहास', 'इतिहासलेखन : पाश्चात्त्य परंपरा', 1),
    ('इतिहास', 'इतिहासलेखन : भारतीय परंपरा', 2),
    ('इतिहास', 'उपयोजित इतिहास', 3),
    ('इतिहास', 'भारतीय कलांचा इतिहास', 4),
    ('इतिहास', 'प्रसारमाध्यमे आणि इतिहास', 5),
    ('इतिहास', 'मनोरंजनाची माध्यमे आणि इतिहास', 6),
    ('इतिहास', 'खेळ आणि इतिहास', 7),
    ('इतिहास', 'पर्यटन आणि इतिहास', 8),
    ('इतिहास', 'ऐतिहासिक ठेव्यांचे जतन', 9),
    ('राज्यशास्त्र', 'संविधानाची वाटचाल', 10),
    ('राज्यशास्त्र', 'निवडणूक प्रक्रिया', 11),
    ('राज्यशास्त्र', 'राजकीय पक्ष', 12),
    ('राज्यशास्त्र', 'सामाजिक व राजकीय चळवळी', 13),
    ('राज्यशास्त्र', 'भारतीय लोकशाहीपुढील आव्हाने', 14)
) as data(unit, lesson, seq)
where s.name = 'इतिहास व राज्यशास्त्र' and s.medium = 'marathi' and st.name = '10th';

-- Subject 7: भूगोल
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'भूगोल', 7 from standards where name = '10th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('क्षेत्रभेट', 1),
    ('स्थान-विस्तार', 2),
    ('प्राकृतिक रचना व जलप्रणाली', 3),
    ('हवामान', 4),
    ('नैसर्गिक वनस्पती व प्राणी', 5),
    ('लोकसंख्या', 6),
    ('मानवी वस्ती', 7),
    ('अर्थव्यवस्था व व्यवसाय', 8),
    ('पर्यटन, वाहतूक व संदेशवहन', 9)
) as data(lesson, seq)
where s.name = 'भूगोल' and s.medium = 'marathi' and st.name = '10th';

-- =============================================
-- END OF CURRICULUM SEED DATA
-- =============================================

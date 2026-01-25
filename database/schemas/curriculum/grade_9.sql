-- =============================================
-- 9TH STANDARD CURRICULUM ONLY
-- Run this if you already have 10th Standard in DB
-- =============================================

-- Add 9th Standard (safe - won't duplicate if exists)
insert into standards (name) 
select '9th' where not exists (select 1 from standards where name = '9th');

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

-- Subject 2: Marathi (Aksharbharati)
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

-- Subject 3: English (Third Language)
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

-- =============================================
-- END OF 9TH STANDARD CURRICULUM
-- =============================================

-- =============================================
-- 7TH STANDARD CURRICULUM ONLY
-- Run this if you already have 8th/9th/10th in DB
-- =============================================

-- Add 7th Standard (safe - won't duplicate if exists)
insert into standards (name) 
select '7th' where not exists (select 1 from standards where name = '7th');

-- =============================================
-- 7TH - ENGLISH MEDIUM CURRICULUM
-- =============================================

-- Subject 1: English (Balbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'English', 1 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('It''s a Small World', null, 1),
    ('Warm up with Tara and Friends', null, 2),
    ('Little Girls Wiser than Old People', null, 3),
    ('Journey to the West', null, 4),
    ('Children are going to school', 'Poem', 5),
    ('In a Class of their own', null, 6),
    ('We shall overcome', null, 7),
    ('Two Fables', null, 8),
    ('Teeny-tiny', null, 9),
    ('Great Scientists have a Questioning Mind', null, 10),
    ('Sleep, Baby, Sleep!', 'Poem', 11),
    ('The Welcome', null, 12),
    ('News Analysis', null, 13),
    ('Please don''t read this poem!', 'Poem', 14),
    ('The Red-Headed League', null, 15),
    ('Home Sweet Home', 'Poem', 16),
    ('Double Standards', null, 17),
    ('Baby Pangolin''s Night Out', null, 18),
    ('Chasing the Sea Monster', null, 19),
    ('A Parody', 'Poem', 20),
    ('Papa Panov''s Special Christmas', null, 21)
) as data(lesson, type, seq)
where s.name = 'English' and s.medium = 'english' and st.name = '7th';

-- Subject 2: Marathi (Sulabhbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Marathi', 2 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Prarthana', 'Prayer', 1),
    ('Shyamche Bandhuprem', null, 2),
    ('Majhya Anganat', null, 3),
    ('Gopalkrushna Gokhale', null, 4),
    ('Dasara', null, 5),
    ('Tap-tap Padti', 'Poem', 6),
    ('Aajari Padnyacha Prayog', null, 7),
    ('Shabdanna Kashi Futli', null, 8),
    ('Vachuya - Lihuya', null, 9),
    ('Pandita Ramabai', null, 10),
    ('Lek', 'Poem', 11),
    ('Rojnishi', null, 12),
    ('Adalbadal', null, 13),
    ('Santvani', null, 14)
) as data(lesson, type, seq)
where s.name = 'Marathi' and s.medium = 'english' and st.name = '7th';

-- Subject 3: Hindi (Sulabhbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Hindi', 3 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Unit 1', 'Vachan Mela', 1),
    ('Unit 1', 'Phool aur Kaante', 2),
    ('Unit 1', 'Dadi Maa ka Parivar', 3),
    ('Unit 1', 'Dehat aur Shahar', 4),
    ('Unit 1', 'Bandar ka Dhanda', 5),
    ('Unit 1', '"Pruthvi" se "Agni" tak', 6),
    ('Unit 1', 'Jahan Chah, Wahan Raah', 7),
    ('Unit 1', 'Jivan Nahi Marta Hai', 8),
    ('Unit 2', 'Aspatal', 9),
    ('Unit 2', 'Beti Yug', 10),
    ('Unit 2', 'Do Laghukathaye', 11),
    ('Unit 2', 'Shabd Sampada', 12),
    ('Unit 2', 'Basant Geet', 13),
    ('Unit 2', 'Chanda Mama ki Jay', 14),
    ('Unit 2', 'Rahasya', 15),
    ('Unit 2', 'Hum Chalte Seena Taan ke', 16)
) as data(unit, lesson, seq)
where s.name = 'Hindi' and s.medium = 'english' and st.name = '7th';

-- Subject 4: Mathematics
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Mathematics', 4 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Geometrical Constructions', 1),
    ('Multiplication and Division of Integers', 2),
    ('HCF and LCM', 3),
    ('Angles and Pairs of Angles', 4),
    ('Operations on Rational Numbers', 5),
    ('Indices', 6),
    ('Joint Bar Graph', 7),
    ('Algebraic Expressions and Operations', 8),
    ('Direct Proportion and Inverse Proportion', 9),
    ('Banks and Simple Interest', 10),
    ('Circle', 11),
    ('Perimeter and Area', 12),
    ('Pythagoras'' Theorem', 13),
    ('Algebraic Formulae - Expansion of Squares', 14),
    ('Statistics', 15)
) as data(lesson, seq)
where s.name = 'Mathematics' and s.medium = 'english' and st.name = '7th';

-- Subject 5: General Science
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'General Science', 5 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('The Living World: Adaptations and Classification', 1),
    ('Plants: Structure and Function', 2),
    ('Properties of Natural Resources', 3),
    ('Nutrition in Living Organisms', 4),
    ('Food Safety', 5),
    ('Measurement of Physical Quantities', 6),
    ('Motion, Force and Work', 7),
    ('Static Electricity', 8),
    ('Heat', 9),
    ('Disaster Management', 10),
    ('Cell Structure and Micro-organisms', 11),
    ('The Muscular System and Digestive System', 12),
    ('Changes – Physical and Chemical', 13),
    ('Elements, Compounds and Mixtures', 14),
    ('Materials we Use', 15),
    ('Natural Resources', 16),
    ('Effects of Light', 17),
    ('Sound: Production of Sound', 18),
    ('Properties of a Magnetic Field', 19),
    ('In the World of Stars', 20)
) as data(lesson, seq)
where s.name = 'General Science' and s.medium = 'english' and st.name = '7th';

-- Subject 6: History and Civics
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'History and Civics', 6 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('History', 'Sources of History', 1),
    ('History', 'India before the Times of Shivaji Maharaj', 2),
    ('History', 'Religious Synthesis', 3),
    ('History', 'Maharashtra before the Times of Shivaji Maharaj', 4),
    ('History', 'The Foundation of the Swaraj', 5),
    ('History', 'Conflict with the Mughals', 6),
    ('History', 'The Administration of the Swaraj', 7),
    ('History', 'An Ideal Ruler', 8),
    ('History', 'The Maratha War of Independence', 9),
    ('History', 'The Expansion of the Maratha Power', 10),
    ('History', 'Marathas – The Protectors of the Nation', 11),
    ('History', 'Progression of the Empire', 12),
    ('History', 'Life of the People in Maharashtra', 13),
    ('Civics', 'Introduction to our Constitution', 14),
    ('Civics', 'Preamble to the Constitution', 15),
    ('Civics', 'Features of the Constitution', 16),
    ('Civics', 'Fundamental Rights – Part I', 17),
    ('Civics', 'Fundamental Rights – Part II', 18),
    ('Civics', 'Directive Principles of State Policy and Fundamental Duties', 19)
) as data(unit, lesson, seq)
where s.name = 'History and Civics' and s.medium = 'english' and st.name = '7th';

-- Subject 7: Geography
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Geography', 7 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('How Seasons Occur – Part 1', 1),
    ('The Sun, the Moon and the Earth', 2),
    ('Tides', 3),
    ('Air Pressure', 4),
    ('Winds', 5),
    ('Natural Regions', 6),
    ('Soils', 7),
    ('How Seasons Occur – Part 2', 8),
    ('Agriculture', 9),
    ('Human Settlements', 10),
    ('Contour Maps and Landforms', 11)
) as data(lesson, seq)
where s.name = 'Geography' and s.medium = 'english' and st.name = '7th';


-- =============================================
-- 7TH - MARATHI MEDIUM CURRICULUM (मराठी माध्यम)
-- =============================================

-- Subject 1: मराठी (बालभारती)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'मराठी', 1 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('जय जय महाराष्ट्र माझा', 'गीत', 1),
    ('स्वप्न विकणारा माणूस', null, 2),
    ('तोडणी', null, 3),
    ('श्रावणमास', 'कविता', 4),
    ('भांड्यांच्या दुनियेत', null, 5),
    ('थोरल्यांची ओळख - डॉ. खानखोजे', null, 6),
    ('माझी मराठी', 'कविता', 7),
    ('गचकअंधारी', null, 8),
    ('नातवंडांस पत्र', null, 9),
    ('पंढरीचा वारकरी - संत जनाबाई', null, 10),
    ('लेक', 'कविता', 11),
    ('रोजनिशी', null, 12),
    ('अदलाबदल', null, 13),
    ('संतवाणी', null, 14)
) as data(lesson, type, seq)
where s.name = 'मराठी' and s.medium = 'marathi' and st.name = '7th';

-- Subject 2: हिंदी (सुलभभारती)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'हिंदी', 2 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('पहिली इकाई', 'वाचन मेला', 1),
    ('पहिली इकाई', 'फूल और काँटे', 2),
    ('पहिली इकाई', 'दादी माँ का परिवार', 3),
    ('पहिली इकाई', 'देहात और शहर', 4),
    ('पहिली इकाई', 'बंदर का धंदा', 5),
    ('पहिली इकाई', '"पृथ्वी" से "अग्नि" तक', 6),
    ('पहिली इकाई', 'जहाँ चाह, वहाँ राह', 7),
    ('पहिली इकाई', 'जीवन नहीं मरता है', 8),
    ('दुसरी इकाई', 'अस्पताल', 9),
    ('दुसरी इकाई', 'बेटी युग', 10),
    ('दुसरी इकाई', 'दो लघुकथाएँ', 11),
    ('दुसरी इकाई', 'शब्द संपदा', 12),
    ('दुसरी इकाई', 'बसंत गीत', 13),
    ('दुसरी इकाई', 'चंदा मामा की जय', 14),
    ('दुसरी इकाई', 'रहस्य', 15),
    ('दुसरी इकाई', 'हम चलते सीना तान के', 16)
) as data(unit, lesson, seq)
where s.name = 'हिंदी' and s.medium = 'marathi' and st.name = '7th';

-- Subject 3: English (My English Book)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'English', 3 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('It''s a Small World', null, 1),
    ('Warm up with Tara and Friends', null, 2),
    ('Little Girls Wiser than Old People', null, 3),
    ('Journey to the West', null, 4),
    ('Children are going to school', 'Poem', 5),
    ('In a Class of their own', null, 6),
    ('We shall overcome', null, 7),
    ('Two Fables', null, 8),
    ('Teeny-tiny', null, 9),
    ('Great Scientists have a Questioning Mind', null, 10),
    ('Sleep, Baby, Sleep!', 'Poem', 11),
    ('The Welcome', null, 12),
    ('News Analysis', null, 13),
    ('Please don''t read this poem!', 'Poem', 14),
    ('The Red-Headed League', null, 15),
    ('Home Sweet Home', 'Poem', 16),
    ('Double Standards', null, 17),
    ('Baby Pangolin''s Night Out', null, 18),
    ('Chasing the Sea Monster', null, 19),
    ('A Parody', 'Poem', 20),
    ('Papa Panov''s Special Christmas', null, 21)
) as data(lesson, type, seq)
where s.name = 'English' and s.medium = 'marathi' and st.name = '7th';

-- Subject 4: गणित
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'गणित', 4 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('भौमितिक रचना', 1),
    ('पूर्णांक संख्यांचा गुणाकार व भागाकार', 2),
    ('मसावि - लसावि', 3),
    ('कोन व कोनांच्या जोड्या', 4),
    ('परिमेय संख्या व त्यांवरील क्रिया', 5),
    ('घातांक', 6),
    ('जोडस्तंभालेख', 7),
    ('बैजिक राशी व त्यांवरील क्रिया', 8),
    ('समप्रमाण आणि व्यस्तप्रमाण', 9),
    ('बँक व सरळव्याज', 10),
    ('वर्तुळ', 11),
    ('परिमिती व क्षेत्रफळ', 12),
    ('पायथागोरसचा सिद्धान्त', 13),
    ('बैजिक सूत्रे - वर्गविस्तार', 14),
    ('सांख्यिकी', 15)
) as data(lesson, seq)
where s.name = 'गणित' and s.medium = 'marathi' and st.name = '7th';

-- Subject 5: सामान्य विज्ञान
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'सामान्य विज्ञान', 5 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('सजीव सृष्टी : अनुकूलन व वर्गीकरण', 1),
    ('वनस्पती : रचना व कार्ये', 2),
    ('नैसर्गिक संसाधनांचे गुणधर्म', 3),
    ('सजीवांतील पोषण', 4),
    ('अन्नपदार्थांची सुरक्षा', 5),
    ('भौतिक राशींचे मापन', 6),
    ('गती, बल व कार्य', 7),
    ('स्थितिक विद्युत', 8),
    ('उष्णता', 9),
    ('आपत्ती व्यवस्थापन', 10),
    ('पेशीरचना आणि सूक्ष्मजीव', 11),
    ('मानवी स्नायू व पचनसंस्था', 12),
    ('बदल : भौतिक व रासायनिक', 13),
    ('मूलद्रव्ये, संयुगे आणि मिश्रणे', 14),
    ('पदार्थ : आपल्या वापरातील', 15),
    ('नैसर्गिक साधनसंपत्ती', 16),
    ('प्रकाशाचे परिणाम', 17),
    ('ध्वनी : ध्वनीची निर्मिती', 18),
    ('चुंबकीय क्षेत्राचे गुणधर्म', 19),
    ('तारकांच्या दुनियेत', 20)
) as data(lesson, seq)
where s.name = 'सामान्य विज्ञान' and s.medium = 'marathi' and st.name = '7th';

-- Subject 6: इतिहास व नागरिकशास्त्र
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'इतिहास व नागरिकशास्त्र', 6 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('इतिहास', 'इतिहासाची साधने', 1),
    ('इतिहास', 'शिवपूर्वकालीन भारत', 2),
    ('इतिहास', 'धार्मिक समन्वय', 3),
    ('इतिहास', 'शिवपूर्वकालीन महाराष्ट्र', 4),
    ('इतिहास', 'स्वराज्यस्थापना', 5),
    ('इतिहास', 'मुघलांशी संघर्ष', 6),
    ('इतिहास', 'स्वराज्यचा कारभार', 7),
    ('इतिहास', 'आदर्श राज्यकर्ता', 8),
    ('इतिहास', 'मराठ्यांचा स्वातंत्र्यसंग्राम', 9),
    ('इतिहास', 'मराठा सत्तेचा विस्तार', 10),
    ('इतिहास', 'राष्ट्ररक्षक मराठे', 11),
    ('इतिहास', 'साम्राज्याची वाटचाल', 12),
    ('इतिहास', 'महाराष्ट्रातील समाजजीवन', 13),
    ('नागरिकशास्त्र', 'आपल्या संविधानाची ओळख', 14),
    ('नागरिकशास्त्र', 'संविधानाची उद्देशिका', 15),
    ('नागरिकशास्त्र', 'संविधानाची वैशिष्ट्ये', 16),
    ('नागरिकशास्त्र', 'मूलभूत हक्क - भाग १', 17),
    ('नागरिकशास्त्र', 'मूलभूत हक्क - भाग २', 18),
    ('नागरिकशास्त्र', 'मार्गदर्शक तत्त्वे आणि मूलभूत कर्तव्ये', 19)
) as data(unit, lesson, seq)
where s.name = 'इतिहास व नागरिकशास्त्र' and s.medium = 'marathi' and st.name = '7th';

-- Subject 7: भूगोल
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'भूगोल', 7 from standards where name = '7th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('ऋतुनिर्मिती - भाग १', 1),
    ('सूर्य, चंद्र व पृथ्वी', 2),
    ('भरती-ओहोटी', 3),
    ('हवेचा दाब', 4),
    ('वारे', 5),
    ('नैसर्गिक प्रदेश', 6),
    ('मृदा', 7),
    ('ऋतुनिर्मिती - भाग २', 8),
    ('शेती', 9),
    ('मानवी वस्ती', 10),
    ('समुच्चरेषा नकाशे आणि भूरूपे', 11)
) as data(lesson, seq)
where s.name = 'भूगोल' and s.medium = 'marathi' and st.name = '7th';

-- =============================================
-- END OF 7TH STANDARD CURRICULUM
-- =============================================

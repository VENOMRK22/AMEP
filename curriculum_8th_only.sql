-- =============================================
-- 8TH STANDARD CURRICULUM ONLY
-- Run this if you already have 9th/10th Standard in DB
-- =============================================

-- Add 8th Standard (safe - won't duplicate if exists)
insert into standards (name) 
select '8th' where not exists (select 1 from standards where name = '8th');

-- =============================================
-- 8TH - ENGLISH MEDIUM CURRICULUM
-- =============================================

-- Subject 1: English (Balbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'English', 1 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('A Time to Believe', null, 1),
    ('Dick Whittington and his Cat', null, 2),
    ('The Pilgrim', 'Poem', 3),
    ('Revathi''s Musical Plants', null, 4),
    ('The Vet', 'Poem', 5),
    ('Excuses!', 'Skit', 6),
    ('Vocation', 'Poem', 7),
    ('Nature Created Man and Woman as Equals', null, 8),
    ('The Worm', 'Poem', 9),
    ('Three Visions for India', null, 10),
    ('The Bees', 'Poem', 11),
    ('Ramanujan', null, 12),
    ('A Battle to Baffle', null, 13),
    ('The Golden Touch', null, 14),
    ('Truth', 'Poem', 15),
    ('Miss Slippery', null, 16),
    ('The Plate of Gold', null, 17),
    ('The Kite Festival', null, 18),
    ('The Last Leaf', null, 19),
    ('Leisure', 'Poem', 20)
) as data(lesson, type, seq)
where s.name = 'English' and s.medium = 'english' and st.name = '8th';

-- Subject 2: Marathi (Sulabhbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Marathi', 2 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Amhi Chalvu Ha Pudhe Varasa', 'Geet', 1),
    ('Me Chitrakar Kasa Zalo', null, 2),
    ('Prabhat', 'Poem', 3),
    ('Apale Bharat Ratna - Sachin Tendulkar', 'Reading Only', 4),
    ('Sawali', null, 5),
    ('Aabhalachi Amhi Lekare', 'Poem', 6),
    ('Naatvandas Patra', null, 7),
    ('Giryarohanacha Anubhav', null, 8),
    ('Zukzuk Gadi', 'Poem', 9),
    ('Amhi Havaye Ka?', null, 10),
    ('Jeevan Gane', 'Poem', 11),
    ('Shabdakosh', 'Sthulvachan', 12),
    ('Santvani', null, 13)
) as data(lesson, type, seq)
where s.name = 'Marathi' and s.medium = 'english' and st.name = '8th';

-- Subject 3: Hindi (Sulabhbharati)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Hindi', 3 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Unit 1', 'Hey Matrubhumi', 1),
    ('Unit 1', 'Waris Kaun?', 2),
    ('Unit 1', 'Nakhun Kyun Badhte Hai', 3),
    ('Unit 1', 'Gaon-Shahar', 4),
    ('Unit 1', 'Madhuban', 5),
    ('Unit 1', 'Zara Pyar se Bolna Seekh Lijiye', 6),
    ('Unit 1', 'Mere Raza Sahab', 7),
    ('Unit 1', 'Purn Vishram', 8),
    ('Unit 1', 'Anmol Vani', 9),
    ('Unit 2', 'Dharti ka Aangan Mahake', 10),
    ('Unit 2', 'Do Laghukathaye', 11),
    ('Unit 2', 'Luckdwara', 12),
    ('Unit 2', 'Sauhard - Soumanasy', 13),
    ('Unit 2', 'Khetibari', 14),
    ('Unit 2', 'Andhayug', 15),
    ('Unit 2', 'Swarajya Mera Janmasiddh Adhikar Hai', 16),
    ('Unit 2', 'Mera Vidroh', 17),
    ('Unit 2', 'Nhi Kuch Isse Badhkar', 18)
) as data(unit, lesson, seq)
where s.name = 'Hindi' and s.medium = 'english' and st.name = '8th';

-- Subject 4: Mathematics
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Mathematics', 4 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Part 1', 'Rational and Irrational Numbers', 1),
    ('Part 1', 'Parallel Lines and Transversal', 2),
    ('Part 1', 'Indices and Cube Root', 3),
    ('Part 1', 'Altitudes and Medians of a Triangle', 4),
    ('Part 1', 'Expansion Formulae', 5),
    ('Part 1', 'Factorisation of Algebraic Expressions', 6),
    ('Part 1', 'Variation', 7),
    ('Part 1', 'Quadrilateral: Constructions and Types', 8),
    ('Part 1', 'Discount and Commission', 9),
    ('Part 2', 'Division of Polynomials', 10),
    ('Part 2', 'Statistics', 11),
    ('Part 2', 'Equations in One Variable', 12),
    ('Part 2', 'Congruence of Triangles', 13),
    ('Part 2', 'Compound Interest', 14),
    ('Part 2', 'Area', 15),
    ('Part 2', 'Surface Area and Volume', 16),
    ('Part 2', 'Circle: Chord and Arc', 17)
) as data(unit, lesson, seq)
where s.name = 'Mathematics' and s.medium = 'english' and st.name = '8th';

-- Subject 5: General Science
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'General Science', 5 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Living World and Classification of Microbes', 1),
    ('Health and Diseases', 2),
    ('Force and Pressure', 3),
    ('Current Electricity and Magnetism', 4),
    ('Inside the Atom', 5),
    ('Composition of Matter', 6),
    ('Metals and Non-metals', 7),
    ('Pollution', 8),
    ('Disaster Management', 9),
    ('Cell and Cell Organelles', 10),
    ('Human Body and Organ System', 11),
    ('Introduction to Acid and Base', 12),
    ('Chemical Change and Chemical Bond', 13),
    ('Measurement and Effects of Heat', 14),
    ('Sound', 15),
    ('Reflection of Light', 16),
    ('Man made Materials', 17),
    ('Ecosystems', 18),
    ('Life Cycle of Stars', 19)
) as data(lesson, seq)
where s.name = 'General Science' and s.medium = 'english' and st.name = '8th';

-- Subject 6: History and Civics
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'History and Civics', 6 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('History', 'Sources of History', 1),
    ('History', 'Europe and India', 2),
    ('History', 'Effects of British Rule', 3),
    ('History', 'The Freedom Struggle of 1857', 4),
    ('History', 'Social and Religious Reforms', 5),
    ('History', 'Struggle for Independence', 6),
    ('History', 'Non-co-operation Movement', 7),
    ('History', 'Civil Disobedience Movement', 8),
    ('History', 'Last Phase of Struggle for Independence', 9),
    ('History', 'Armed Revolutionary Movement', 10),
    ('History', 'Struggle for Equality', 11),
    ('History', 'India gains Independence', 12),
    ('History', 'Fulfillment of Struggle for Independence', 13),
    ('History', 'Formation of State of Maharashtra', 14),
    ('Civics', 'Introduction to the Parliamentary System', 15),
    ('Civics', 'The Indian Parliament', 16),
    ('Civics', 'The Union Executive', 17),
    ('Civics', 'The Indian Judicial System', 18),
    ('Civics', 'The State Government', 19),
    ('Civics', 'Bureaucracy', 20)
) as data(unit, lesson, seq)
where s.name = 'History and Civics' and s.medium = 'english' and st.name = '8th';

-- Subject 7: Geography
insert into subjects (standard_id, medium, name, sequence) 
select id, 'english', 'Geography', 7 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('Local Time and Standard Time', 1),
    ('Interior of the Earth', 2),
    ('Humidity and Clouds', 3),
    ('Structure of Ocean Floor', 4),
    ('Ocean Currents', 5),
    ('Land Use', 6),
    ('Population', 7),
    ('Industries', 8),
    ('Map Scale', 9),
    ('Field Visit', 10)
) as data(lesson, seq)
where s.name = 'Geography' and s.medium = 'english' and st.name = '8th';


-- =============================================
-- 8TH - MARATHI MEDIUM CURRICULUM (मराठी माध्यम)
-- =============================================

-- Subject 1: मराठी (बालभारती)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'मराठी', 1 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('भारत देश महान', 'गीत', 1),
    ('माझ्या देशावर माझे प्रेम आहे', null, 2),
    ('लाखाचा... कोटीच्या गप्पा', null, 3),
    ('नव्या युगाचे गाणे', 'कविता', 4),
    ('सुरांचे जादूगार', null, 5),
    ('असा रंगारी श्रावण', 'कविता', 6),
    ('अन्नदाता', 'कविता', 7),
    ('धाडसी कॅप्टन : राधिका मेनन', null, 8),
    ('विज्ञानाची दृष्टी', null, 9),
    ('लिओनार्दो द विंची', null, 10),
    ('स्वामी विवेकानंदांची भारतयात्रा', null, 11),
    ('गोधडी', 'कविता', 12),
    ('पाडा', null, 13),
    ('संतवाणी', null, 14)
) as data(lesson, type, seq)
where s.name = 'मराठी' and s.medium = 'marathi' and st.name = '8th';

-- Subject 2: हिंदी (सुलभभारती)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'हिंदी', 2 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('पहिली इकाई', 'हे मातृभूमि', 1),
    ('पहिली इकाई', 'वारिस कौन?', 2),
    ('पहिली इकाई', 'नाखून क्यों बढ़ते हैं', 3),
    ('पहिली इकाई', 'गाँव-शहर', 4),
    ('पहिली इकाई', 'मधुबन', 5),
    ('पहिली इकाई', 'ज़रा प्यार से बोलना सीख लीजिये', 6),
    ('पहिली इकाई', 'मेरे रज़ा साहब', 7),
    ('पहिली इकाई', 'पूर्ण विश्राम', 8),
    ('पहिली इकाई', 'अनमोल वाणी', 9),
    ('दुसरी इकाई', 'धरती का आँगन महके', 10),
    ('दुसरी इकाई', 'दो लघुकथाएँ', 11),
    ('दुसरी इकाई', 'लकड़हारा', 12),
    ('दुसरी इकाई', 'सौहार्द - सौमनस्य', 13),
    ('दुसरी इकाई', 'खेतीबारी', 14),
    ('दुसरी इकाई', 'अंधयुग', 15),
    ('दुसरी इकाई', 'स्वराज्य मेरा जन्मसिद्ध अधिकार है', 16),
    ('दुसरी इकाई', 'मेरा विद्रोह', 17),
    ('दुसरी इकाई', 'नहीं कुछ इससे बढ़कर', 18)
) as data(unit, lesson, seq)
where s.name = 'हिंदी' and s.medium = 'marathi' and st.name = '8th';

-- Subject 3: English (My English Book)
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'English', 3 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, type, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('A Time to Believe', null, 1),
    ('Dick Whittington and his Cat', null, 2),
    ('The Pilgrim', 'Poem', 3),
    ('Revathi''s Musical Plants', null, 4),
    ('The Vet', 'Poem', 5),
    ('Excuses!', 'Skit', 6),
    ('Vocation', 'Poem', 7),
    ('Nature Created Man and Woman as Equals', null, 8),
    ('The Worm', 'Poem', 9),
    ('Three Visions for India', null, 10),
    ('The Bees', 'Poem', 11),
    ('Ramanujan', null, 12),
    ('A Battle to Baffle', null, 13),
    ('The Golden Touch', null, 14),
    ('Truth', 'Poem', 15),
    ('Miss Slippery', null, 16),
    ('The Plate of Gold', null, 17),
    ('The Kite Festival', null, 18),
    ('The Last Leaf', null, 19),
    ('Leisure', 'Poem', 20)
) as data(lesson, type, seq)
where s.name = 'English' and s.medium = 'marathi' and st.name = '8th';

-- Subject 4: गणित
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'गणित', 4 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('विभाग १', 'परिमेय व अपरिमेय संख्या', 1),
    ('विभाग १', 'समांतर रेषा व छेदिका', 2),
    ('विभाग १', 'घातांक व घनमूळ', 3),
    ('विभाग १', 'त्रिकोणाचे शिरोलंब व मध्यगा', 4),
    ('विभाग १', 'विस्तार सूत्रे', 5),
    ('विभाग १', 'बैजिक राशींचे अवयव', 6),
    ('विभाग १', 'चलन', 7),
    ('विभाग १', 'चौकोन रचना व प्रकार', 8),
    ('विभाग १', 'सूट व कमिशन', 9),
    ('विभाग २', 'बहुपदीचा भागाकार', 10),
    ('विभाग २', 'सांख्यिकी', 11),
    ('विभाग २', 'एकचल समीकरणे', 12),
    ('विभाग २', 'त्रिकोणांची एकरूपता', 13),
    ('विभाग २', 'चक्रवाढ व्याज', 14),
    ('विभाग २', 'क्षेत्रफळ', 15),
    ('विभाग २', 'पृष्ठफळ व घनफळ', 16),
    ('विभाग २', 'वर्तुळ - जीवा व कंस', 17)
) as data(unit, lesson, seq)
where s.name = 'गणित' and s.medium = 'marathi' and st.name = '8th';

-- Subject 5: सामान्य विज्ञान
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'सामान्य विज्ञान', 5 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('सजीव सृष्टी व सूक्ष्मजीवांचे वर्गीकरण', 1),
    ('आरोग्य व रोग', 2),
    ('बल व दाब', 3),
    ('धारा विद्युत आणि चुंबकत्व', 4),
    ('अणुचे अंतरंग', 5),
    ('द्रव्याची रचना', 6),
    ('धातू - अधातू', 7),
    ('प्रदूषण', 8),
    ('आपत्ती व्यवस्थापन', 9),
    ('पेशी व पेशींची अंगके', 10),
    ('मानवी शरीर व इंद्रियसंस्था', 11),
    ('आम्ल, आम्लारी ओळख', 12),
    ('रासायनिक बदल व रासायनिक बंध', 13),
    ('उष्णतेचे मापन व परिणाम', 14),
    ('ध्वनी', 15),
    ('प्रकाशाचे परावर्तन', 16),
    ('मानवनिर्मित पदार्थ', 17),
    ('परिसंस्था', 18),
    ('ताऱ्यांची जीवनयात्रा', 19)
) as data(lesson, seq)
where s.name = 'सामान्य विज्ञान' and s.medium = 'marathi' and st.name = '8th';

-- Subject 6: इतिहास व नागरिकशास्त्र
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'इतिहास व नागरिकशास्त्र', 6 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, unit, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('इतिहास', 'इतिहासाची साधने', 1),
    ('इतिहास', 'युरोप आणि भारत', 2),
    ('इतिहास', 'ब्रिटिश सत्तेचे परिणाम', 3),
    ('इतिहास', '१८५७ चा स्वातंत्र्यलढा', 4),
    ('इतिहास', 'सामाजिक व धार्मिक प्रबोधन', 5),
    ('इतिहास', 'स्वातंत्र्य चळवळीच्या युगाला प्रारंभ', 6),
    ('इतिहास', 'असहकार चळवळ', 7),
    ('इतिहास', 'सविनय कायदेभंग चळवळ', 8),
    ('इतिहास', 'स्वातंत्र्यलढ्याचे अंतिम पर्व', 9),
    ('इतिहास', 'सशस्त्र क्रांतिकारक चळवळ', 10),
    ('इतिहास', 'समतेचा लढा', 11),
    ('इतिहास', 'भारताला स्वातंत्र्य प्राप्ती', 12),
    ('इतिहास', 'स्वातंत्र्यलढ्याची परिपूर्ती', 13),
    ('इतिहास', 'महाराष्ट्र राज्याची निर्मिती', 14),
    ('नागरिकशास्त्र', 'संसदीय शासन पद्धतीची ओळख', 15),
    ('नागरिकशास्त्र', 'भारताची संसद', 16),
    ('नागरिकशास्त्र', 'केंद्रीय कार्यकारी मंडळ', 17),
    ('नागरिकशास्त्र', 'भारताची न्यायव्यवस्था', 18),
    ('नागरिकशास्त्र', 'राज्य शासन', 19),
    ('नागरिकशास्त्र', 'नोकरशाही', 20)
) as data(unit, lesson, seq)
where s.name = 'इतिहास व नागरिकशास्त्र' and s.medium = 'marathi' and st.name = '8th';

-- Subject 7: भूगोल
insert into subjects (standard_id, medium, name, sequence) 
select id, 'marathi', 'भूगोल', 7 from standards where name = '8th';

insert into lessons (subject_id, unit_name, name, lesson_type, sequence)
select s.id, null, lesson, null, seq from subjects s
join standards st on s.standard_id = st.id
cross join (values
    ('स्थानिक वेळ व प्रमाण वेळ', 1),
    ('पृथ्वीचे अंतरंग', 2),
    ('आर्द्रता व ढग', 3),
    ('सागरतळ रचना', 4),
    ('सागरी प्रवाह', 5),
    ('भूमी उपयोजन', 6),
    ('लोकसंख्या', 7),
    ('उद्योग', 8),
    ('नकाशा प्रमाण', 9),
    ('क्षेत्रभेट', 10)
) as data(lesson, seq)
where s.name = 'भूगोल' and s.medium = 'marathi' and st.name = '8th';

-- =============================================
-- END OF 8TH STANDARD CURRICULUM
-- =============================================

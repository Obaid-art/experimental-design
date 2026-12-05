export const WHY = `
<h1>Why this design</h1>
<p class="cite">A note for instructors and reviewers. Every design choice on this platform follows from published evidence on how people learn quantitative material. This page states the choices, the evidence behind each, and what the same evidence told us not to do. Full references with DOIs are listed at the end; the complete review with effect sizes is kept with the course files.</p>

<h2>1. What a lesson looks like, and why</h2>
<p>Each lesson is a short sequence of cards, and every card carries one idea. The order inside a lesson is fixed: an engineering situation, the equation written in full academic form, the equation read symbol by symbol, a worked example in which the numbers visibly travel from where they were defined into their places in the formula, an interactive card in which one quantity is varied while the rest are held still, and finally one or two check questions. The strip at the top of every lesson shows this sequence so the student always knows where they are.</p>
<p>This order is not a stylistic preference. It is the sequence that the research on instruction for novices recommends: reduce extraneous load first, then build the schema with a complete example, then let the learner act on it.</p>

<h2>2. One idea per screen, few words</h2>
<p>Working memory is narrow. Instruction for novices should remove everything that does not serve the current idea so that capacity is left for building understanding (Sweller, van Merriënboer and Paas, 2019). Mayer's multimedia principles make this concrete: coherence (remove extraneous material), signalling (cue what matters now), and segmenting (break the lesson into learner-paced pieces). Each has been meta-analysed. Segmenting improves retention and transfer and lowers reported load across 56 investigations (Rey et al., 2019). Signalling gives gains of about half a standard deviation for retention (Schneider et al., 2018; Alpizar et al., 2020). An overview of 29 reviews covering 1,189 studies found that eleven multimedia principles have reliable positive effects, and that design matters most for complex material (Noetel et al., 2022).</p>
<p><b>What this platform does:</b> single-idea cards, a Next button under the student's control, one line revealed at a time, and a lit symbol or a travelling number as the only signal of what to look at. Text on a card is kept to what a person would say aloud.</p>
<p><b>What it avoids:</b> dense slides, bulleted lists of six facts, and decorative images. The expertise-reversal effect (Kalyuga et al., 2003) warns that fine segmentation can slow a student who already knows the material, so nothing is locked: any card can be skipped, and the solved-problems bank is reachable without walking the lesson.</p>

<h2>3. Equations read symbol by symbol, then interrogated</h2>
<p>Understanding an equation means linking each pattern of symbols to a meaning: experts see "balancing", "parts of a whole", "dependence" where novices see letters (Sherin, 2001). Expert problem solving blends that conceptual reading with the formal manipulation rather than plugging numbers in (Kuo et al., 2013). Variation theory gives a method for building the reading: a critical feature is noticed only when it varies against a background that stays fixed (Marton, 2015; Bussey, Orgill and Crippen, 2013). The ASA's GAISE College Report asks that technology be used to explore concepts, not only to compute (GAISE, 2016). The review of simulation research in science education adds a caution: better visualisation does not by itself produce learning; the simulation must be embedded in the lesson with prompts (Rutten, van Joolingen and van der Veen, 2012).</p>
<p><b>What this platform does:</b> every symbol is defined in plain words on the card where it first appears, and can be tapped later to light up its definition. Every equation is followed by an interrogation card: sliders change one quantity at a time while a plot redraws, and a fixed set of prompts asks when the result is zero, which term dominates, and what each constant does. The prompts set the sliders for the student, so the interrogation is guided, not free play.</p>

<h2>4. Worked examples first, with the numbers moving</h2>
<p>The worked-example effect is among the most replicated findings in instructional psychology: novices learn more from studying complete solutions than from solving the same problems (Sweller and Cooper, 1985). It was shown specifically for statistics problems by Paas (1992), who found that worked and partly worked problems gave better transfer with less effort than conventional practice. The most recent meta-analysis of worked examples in mathematics estimates a gain of 0.48 standard deviations, with correct examples outperforming erroneous ones (Barbieri et al., 2023). Order matters: an example followed by a problem beats a problem followed by an example (van Gog, Kester and Paas, 2011). In engineering, fading of worked steps during circuit practice was studied in the Journal of Engineering Education (Moreno, Reisslein and Ozogul, 2009).</p>
<p><b>What this platform does:</b> every equation is followed by at least one fully worked example from the course's own slides, with the given quantities shown as labelled chips and each number animating from its chip into the numerator, denominator or bracket where it belongs. Results become new chips that feed later steps, so the student sees the chain of dependence. Each example ends with a sentence on what the number means. Only then come the checks and the solved-problems bank, which fades the support: the student reads the problem, tries it, and opens the solution step by step.</p>

<h2>5. Zero-jeopardy feedback, every time</h2>
<p>Feedback works best when it is immediate, task-focused, and explains why (Shute, 2008). Across 435 studies, feedback improves learning by about half a standard deviation, and feedback that gives the correct answer with an explanation is far more effective than a right-or-wrong signal (Wisniewski, Zierer and Hattie, 2020). In computer-based environments elaborated feedback produced the largest effects and immediate feedback beat delayed feedback for lower-order outcomes (Van der Kleij, Feskens and Eggen, 2015). Statistics anxiety is real and widespread (Chew and Dillon, 2014), and attitudes toward statistics correlate with achievement at about r = 0.30 (Emmioğlu and Çapa-Aydın, 2012).</p>
<p><b>What this platform does:</b> every check question shows, whatever the student chose, the right answer and the reason, plus a short reason why the chosen wrong option was wrong. Nothing is deducted. A numeric question has a "Show me" button. No question gates progress.</p>

<h2>6. Retrieval and spacing instead of cramming</h2>
<p>Retrieval practice benefits learning across levels, subjects and formats (Agarwal, Nunes and Blunt, 2021); 222 studies with 48,478 students give a gain of 0.50 for classroom quizzing (Yang et al., 2021); frequent low-stakes quizzes raise class performance by 0.42 and more than double the odds of passing, with the largest benefits for struggling students (Sotola and Crede, 2021). Spacing retrieval out gives a gain of 0.74 over massing it, and simple uniform spacing works as well as expanding schedules (Latimier, Peyre and Ramus, 2021). Carpenter, Pan and Butler (2022) review why these two strategies are underused.</p>
<p><b>What this platform does:</b> the Review page collects the check questions from lessons already seen and brings them back on a simple three-box schedule: a question answered correctly waits longer before returning; one answered wrongly returns the next day. The home page shows how many are due.</p>

<h2>7. Gamification: what we kept and what we refused</h2>
<p>Gamification helps learning modestly, about 0.46 to 0.50 standard deviations in the meta-analyses (Sailer and Homner, 2020; Huang et al., 2020; Bai, Hew and Huang, 2020), and more so in rigorous studies for cognitive outcomes than for motivation. Its effect on intrinsic motivation is small, about 0.26, and it barely touches perceived competence (Li, Hew and Du, 2024). In a statistics course with mostly engineering students, a challenge-based gamified application raised test scores relative to lecture alone (Legaki et al., 2020). The warnings are as consistent as the benefits. A semester with badges, coins and a leaderboard ended with lower motivation, satisfaction and exam scores than the control (Hanus and Fox, 2015). Points, levels and leaderboards act as extrinsic incentives that raise output but not interest (Mekler et al., 2017), and performance-contingent rewards undermine intrinsic motivation (Deci, Koestner and Ryan, 1999). Gains show a novelty effect that fades after about four weeks (Rodrigues et al., 2022).</p>
<p><b>What this platform keeps:</b> visible progress on every lesson and topic, a winding path with mastery rings, a completion card at the end of each lesson, a daily goal of ten cards or checks with a streak that a single missed day does not break, one badge per topic awarded only when every check in the topic has been answered correctly (mastery, not completion or speed), and a one-line narrative frame per topic that puts the student in the engineer's seat for the examples that follow (the "game fiction" that Sailer and Homner found to moderate behavioural effects). All of it is tied to learning actions, never to speed or rank.</p>
<p><b>What it refuses:</b> leaderboards, competition between students, points for volume, timers, lives, and any reward that would make a wrong answer costly. The evidence says these would raise activity for a few weeks and lower learning and motivation over a term.</p>

<h2>8. Accessibility built in</h2>
<p>About 8 percent of men and 0.4 percent of women of European descent have red-green colour-vision deficiency (Birch, 2012). Every plot on this platform uses the Okabe-Ito palette (Okabe and Ito, 2008; Wong, 2011) and never encodes a difference by hue alone: given values and results differ in colour and in border and position; curves differ in colour and in dash; outliers differ in fill. WCAG 2.2 requires that colour not be the only carrier of information, that motion be stoppable, and that contrast be sufficient (W3C, 2023); the platform meets these and offers a Motion switch that turns all animation into immediate reveals, in addition to honouring the operating-system reduced-motion setting. All animation is slow and gentle, with no flashing.</p>
<p>For reading, eye-tracking shows that ordinary sans-serif faces read fastest for people with dyslexia and that special "dyslexia fonts" add nothing (Rello and Baeza-Yates, 2016); the platform uses Inter, a sans-serif face with distinct letterforms and an ordinary (unslashed) zero, at 18 pixels or larger with a text-size control. For attention, the university-level provisions found to help students with ADHD are short segments, visible progress and reduced distraction (Álvarez-Godos, Ferreira and Vieira, 2023): one idea per card, a flow strip, and a progress bar are those provisions. The whole follows the Universal Design for Learning guidelines 3.0 (CAST, 2024): engagement through choice and no jeopardy, representation through words, symbols and pictures together, and action through tapping, sliding, typing and keyboard alone.</p>

<h2>9. Exactness</h2>
<p>Every number a student sees is computed on the page by a numerical library, from the same inputs the student sees, and the full set of worked answers is checked automatically against the course slides before any release. Where a slide contains an arithmetic slip, the platform shows the correct value and says, on the card, what the slide printed and why it differs. A student can therefore check any number by hand and get the same result.</p>

<h2>10. How the platform can be evaluated</h2>
<p>Students report learning less in active formats even while learning more, so perception alone is not evidence (Deslauriers et al., 2019). Interactive web-native textbooks improved grades by 0.28 points on a four-point scale, with the largest gains in the lowest quartile (Edgcomb et al., 2015). Randomised trials of web-based practice with immediate feedback in statistics have shown gains (González et al., 2010; González, Giuliano and Pérez, 2022), and simulation-based curricula have improved scores on the CAOS concept inventory (Tintle et al., 2011; Chance, Wong and Tintle, 2016). A recent null result, Shiny apps added to an otherwise unchanged course, shows that interactivity must replace the medium, not decorate it (Berkmann et al., 2025).</p>
<table><tr><th>Outcome</th><th>Instrument</th><th>Design</th></tr>
<tr><td>Conceptual understanding</td><td>CAOS, 40 items (delMas et al., 2007), plus course items on error propagation</td><td>Pre and post, with a concurrent section taught from the existing slides</td></tr>
<tr><td>Attitude and anxiety</td><td>SATS-36 (Schau et al., 1995)</td><td>Pre and post</td></tr>
<tr><td>Motivation</td><td>Intrinsic Motivation Inventory subscales</td><td>Three times in the term, to see past the novelty effect</td></tr>
<tr><td>Cognitive load</td><td>Paas one-item scale; Leppink et al. (2013) ten items</td><td>After each lesson</td></tr>
<tr><td>Use</td><td>Platform records: cards seen, attempts, first-try accuracy, review adherence</td><td>Linked to exam items</td></tr>
<tr><td>Course outcomes</td><td>Exam scores, pass rates by prior-preparation quartile</td><td>Compared with previous cohorts and the control section</td></tr></table>

<h2>References</h2>
<p class="cite">Agarwal, Nunes and Blunt (2021). Educational Psychology Review, 33, 1409–1453. doi:10.1007/s10648-021-09595-9<br>
Alpizar, Adesope and Wong (2020). Educational Technology Research and Development, 68, 2095–2119. doi:10.1007/s11423-020-09748-7<br>
Álvarez-Godos, Ferreira and Vieira (2023). Frontiers in Psychology, 14, 1216692. doi:10.3389/fpsyg.2023.1216692<br>
Bai, Hew and Huang (2020). Educational Research Review, 30, 100322. doi:10.1016/j.edurev.2020.100322<br>
Barbieri, Miller-Cotto, Clerjuste and Chawla (2023). Educational Psychology Review, 35, 11. doi:10.1007/s10648-023-09745-1<br>
Berkmann, Fisseler, Schützler and Christ (2025). Journal of Statistics and Data Science Education. doi:10.1080/26939169.2025.2479008<br>
Birch (2012). Journal of the Optical Society of America A, 29, 313–320. doi:10.1364/JOSAA.29.000313<br>
Bussey, Orgill and Crippen (2013). Chemistry Education Research and Practice, 14, 9–22. doi:10.1039/C2RP20145C<br>
Carpenter, Pan and Butler (2022). Nature Reviews Psychology, 1, 496–511. doi:10.1038/s44159-022-00089-1<br>
CAST (2024). Universal Design for Learning Guidelines 3.0. udlguidelines.cast.org<br>
Chance, Wong and Tintle (2016). Journal of Statistics Education, 24, 114–126. doi:10.1080/10691898.2016.1223529<br>
Chew and Dillon (2014). Perspectives on Psychological Science, 9, 196–208. doi:10.1177/1745691613518077<br>
Deci, Koestner and Ryan (1999). Psychological Bulletin, 125, 627–668. doi:10.1037/0033-2909.125.6.627<br>
delMas, Garfield, Ooms and Chance (2007). Statistics Education Research Journal, 6, 28–58. doi:10.52041/serj.v6i2.483<br>
Deslauriers, McCarty, Miller, Callaghan and Kestin (2019). PNAS, 116, 19251–19257. doi:10.1073/pnas.1821936116<br>
Edgcomb, Vahid, Lysecky, Knoesen, Amirtharajah and Dorf (2015). ASEE Annual Conference. doi:10.18260/p.24760<br>
Emmioğlu and Çapa-Aydın (2012). Statistics Education Research Journal, 11, 95–102. doi:10.52041/serj.v11i2.332<br>
Freeman et al. (2014). PNAS, 111, 8410–8415. doi:10.1073/pnas.1319030111<br>
GAISE College Report ASA Revision Committee (2016). American Statistical Association.<br>
González, Giuliano and Pérez (2022). Education and Information Technologies, 27, 6437–6457. doi:10.1007/s10639-021-10876-7<br>
González, Jover, Cobo and Muñoz (2010). Computers &amp; Education, 55, 704–713. doi:10.1016/j.compedu.2010.03.003<br>
Hanus and Fox (2015). Computers &amp; Education, 80, 152–161. doi:10.1016/j.compedu.2014.08.019<br>
Huang et al. (2020). Educational Technology Research and Development, 68, 1875–1901. doi:10.1007/s11423-020-09807-z<br>
Kalyuga, Ayres, Chandler and Sweller (2003). Educational Psychologist, 38, 23–31. doi:10.1207/S15326985EP3801_4<br>
Kuo, Hull, Gupta and Elby (2013). Science Education, 97, 32–57. doi:10.1002/sce.21043<br>
Latimier, Peyre and Ramus (2021). Educational Psychology Review, 33, 959–987. doi:10.1007/s10648-020-09572-8<br>
Legaki, Xi, Hamari, Karpouzis and Assimakopoulos (2020). International Journal of Human-Computer Studies, 144, 102496. doi:10.1016/j.ijhcs.2020.102496<br>
Leppink, Paas, Van der Vleuten, Van Gog and Van Merriënboer (2013). Behavior Research Methods, 45, 1058–1072. doi:10.3758/s13428-013-0334-1<br>
Li, Hew and Du (2024). Educational Technology Research and Development, 72, 765–796. doi:10.1007/s11423-023-10337-7<br>
Marton (2015). Necessary Conditions of Learning. Routledge.<br>
Mayer and Fiorella (eds) (2021). The Cambridge Handbook of Multimedia Learning, 3rd ed. doi:10.1017/9781108894333<br>
Mekler, Brühlmann, Tuch and Opwis (2017). Computers in Human Behavior, 71, 525–534. doi:10.1016/j.chb.2015.08.048<br>
Moreno, Reisslein and Ozogul (2009). Journal of Engineering Education, 98, 83–92. doi:10.1002/j.2168-9830.2009.tb01007.x<br>
Noetel et al. (2022). Review of Educational Research, 92, 413–454. doi:10.3102/00346543211052329<br>
Okabe and Ito (2008). Color Universal Design. jfly.uni-koeln.de/color<br>
Paas (1992). Journal of Educational Psychology, 84, 429–434. doi:10.1037/0022-0663.84.4.429<br>
Rello and Baeza-Yates (2016). ACM Transactions on Accessible Computing, 8, 15. doi:10.1145/2897736<br>
Rey et al. (2019). Educational Psychology Review, 31, 389–419. doi:10.1007/s10648-018-9456-4<br>
Rodrigues et al. (2022). International Journal of Educational Technology in Higher Education, 19, 13. doi:10.1186/s41239-021-00314-6<br>
Rutten, van Joolingen and van der Veen (2012). Computers &amp; Education, 58, 136–153. doi:10.1016/j.compedu.2011.07.017<br>
Sailer and Homner (2020). Educational Psychology Review, 32, 77–112. doi:10.1007/s10648-019-09498-w<br>
Schau, Stevens, Dauphinee and Del Vecchio (1995). Educational and Psychological Measurement, 55, 868–875. doi:10.1177/0013164495055005022<br>
Schneider, Beege, Nebel and Rey (2018). Educational Research Review, 23, 1–24. doi:10.1016/j.edurev.2017.11.001<br>
Sherin (2001). Cognition and Instruction, 19, 479–541. doi:10.1207/S1532690XCI1904_3<br>
Shute (2008). Review of Educational Research, 78, 153–189. doi:10.3102/0034654307313795<br>
Sotola and Crede (2021). Educational Psychology Review, 33, 407–426. doi:10.1007/s10648-020-09563-9<br>
Sweller and Cooper (1985). Cognition and Instruction, 2, 59–89. doi:10.1207/s1532690xci0201_3<br>
Sweller, van Merriënboer and Paas (2019). Educational Psychology Review, 31, 261–292. doi:10.1007/s10648-019-09465-5<br>
Theobald et al. (2020). PNAS, 117, 6476–6483. doi:10.1073/pnas.1916903117<br>
Tintle, VanderStoep, Holmes, Quisenberry and Swanson (2011). Journal of Statistics Education, 19(1). doi:10.1080/10691898.2011.11889599<br>
van Gog, Kester and Paas (2011). Contemporary Educational Psychology, 36, 212–218. doi:10.1016/j.cedpsych.2010.10.004<br>
Van der Kleij, Feskens and Eggen (2015). Review of Educational Research, 85, 475–511. doi:10.3102/0034654314564881<br>
W3C (2023). Web Content Accessibility Guidelines 2.2. w3.org/TR/WCAG22<br>
Wisniewski, Zierer and Hattie (2020). Frontiers in Psychology, 10, 3087. doi:10.3389/fpsyg.2019.03087<br>
Wong (2011). Nature Methods, 8, 441. doi:10.1038/nmeth.1618<br>
Yang, Luo, Vadillo, Yu and Shanks (2021). Psychological Bulletin, 147, 399–435. doi:10.1037/bul0000309</p>
`;

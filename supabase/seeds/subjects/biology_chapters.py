"""Complete NCERT Class 11, Class 12 & Entrance/BSc-MSc Dual Biology Curriculum (35 chapters)."""

BIOLOGY_CHAPTERS = [
    # ===================== CLASS 11 (kebo101..kebo119) =====================
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 1,
        "chapter_name": "The Living World",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo101.pdf",
        "diagram_key": "bio_cell",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Binomial nomenclature (ICBN/ICZN), taxonomic hierarchy (Kingdom to Species), defining characteristics of life (metabolism & consciousness), and NCERT taxonomic table.",
        "formulas": [
            {"name": "Taxonomic Hierarchy (Broad -> Specific)", "expression": "Kingdom -> Phylum/Division -> Class -> Order -> Family -> Genus -> Species", "units": "ranks"},
            {"name": "Binomial Format (Linnaeus)", "expression": "Genus (Capitalized) + species (lowercase), Italicized/Underlined + Author", "units": "ICBN/ICZN"},
        ],
        "key_points": [
            "Cellular organization, metabolism, and consciousness are DEFINING properties of living organisms without exception; growth and reproduction have exceptions (mules, sterile worker bees).",
            "As we go HIGHER from Species to Kingdom, the number of common characteristics DECREASES.",
            "NCERT Table 1.1 MUST-KNOW: Man (Homo sapiens, Hominidae, Primata), Housefly (Musca domestica, Muscidae, Diptera), Mango (Mangifera indica, Anacardiaceae, Sapindales), Wheat (Triticum aestivum, Poaceae, Poales).",
            "Plant suffix cues: Family = -aceae (Solanaceae), Order = -ales (Polymoniales)."
        ],
        "common_traps": [
            "Treating Reproduction as a defining feature of life (mules, infertile human couples, and sterile worker bees are alive yet cannot reproduce!).",
            "Capitalizing the specific epithet in binomial names (Mangifera Indica is WRONG; Mangifera indica is RIGHT!)."
        ],
        "exam_tips": [
            "Mnemonic for Taxonomic Hierarchy: Keep Pots Clean Or Family Gets Sick (K-P-C-O-F-G-S).",
            "Memorize EVERY row of NCERT Table 1.1 (Housefly = Diptera/Muscidae, Wheat = Poales/Poaceae) — perennial NEET 4-mark matching question!"
        ],
        "flashcards": [
            ("Why is reproduction NOT an all-inclusive defining characteristic of living organisms?", "Living organisms like mules, sterile worker bees, and infertile humans do not reproduce; conversely, metabolism and cellular organization have zero exceptions."),
            ("What are the Family and Order of Housefly (Musca domestica) and Wheat (Triticum aestivum)?", "Housefly: Muscidae, Diptera. Wheat: Poaceae, Poales."),
            ("How does similarity among organisms change as you move from Species up to Kingdom?", "Common shared characters steadily DECREASE from Species (highest similarity) to Kingdom (lowest)."),
            ("Who introduced Binomial Nomenclature and in which book for animals?", "Carolus Linnaeus (Systema Naturae).")
        ],
        "mcqs": [
            ("Which of the following is a DEFINING feature of all living organisms without exception?",
             ["Reproduction", "Increase in body mass", "Cellular metabolism", "Self-consciousness"], 2,
             "Cellular metabolism occurs in every living organism; self-consciousness is unique to humans, and sterile organisms do not reproduce.", "Defining features of life"),
            ("In the taxonomic classification of Mango (Mangifera indica), 'Sapindales' represents its:",
             ["Family", "Order", "Class", "Division"], 1,
             "Mango: Family = Anacardiaceae, Order = Sapindales, Class = Dicotyledonae.", "NCERT Table 1.1"),
            ("Which binomial name is written strictly according to ICBN rules?",
             ["Mangifera Indica", "mangifera indica", "Mangifera indica Linn.", "Mangifera Indica linn."], 2,
             "Genus capitalized, specific epithet lowercase, italicized, followed by abbreviated author name in roman type.", "Binomial nomenclature rules")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 2,
        "chapter_name": "Biological Classification",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo102.pdf",
        "diagram_key": "bio_cell",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Whittaker's Five Kingdom system, Monera (Archaebacteria, Cyanobacteria, Mycoplasma), Protista (Diatoms, Dinoflagellates, Euglenoids, Slime moulds), Fungi classes, Viruses, Viroids, Prions & Lichens.",
        "formulas": [
            {"name": "Five Kingdoms (R.H. Whittaker, 1969)", "expression": "Monera, Protista, Fungi, Plantae, Animalia", "units": "taxonomy"},
            {"name": "Fungi Classes & Key Examples", "expression": "Phyco (Rhizopus) | Asco (Yeast, Neurospora) | Basidio (Agaricus, Puccinia) | Deutero (Trichoderma, Alternaria)", "units": "fungi"},
        ],
        "key_points": [
            "Mycoplasma (PPLO) are the SMALLEST living cells known, completely LACK a cell wall, and can survive without oxygen!",
            "Archaebacteria survive extreme habitats (methanogens in cow gut, halophiles, thermoacidophiles) due to unique branched-lipid cell membrane & non-peptidoglycan wall.",
            "Diatoms (Chrysophytes) are the 'chief producers in the oceans' with indestructible silica soap-box cell walls (diatomaceous earth); Dinoflagellate Gonyaulax causes Red Tides.",
            "Fungi sexual cycle: Plasmogamy -> Karyogamy -> Meiosis; Ascomycetes & Basidiomycetes have an intervening DIKARYOPHASE (n + n)! Neurospora is extensively used in genetics.",
            "Viroids (T.O. Diener, 1971) = free low-MW RNA WITHOUT protein coat (Potato Spindle Tuber); Prions = abnormally folded infectious PROTEINS (Mad Cow / BSE / CJD)."
        ],
        "common_traps": [
            "Confusing Viroids (free infectious RNA, no protein) with Prions (infectious misfolded PROTEIN, no nucleic acid!).",
            "Placing unicellular eukaryotes like Chlamydomonas/Chlorella or Amoeba in Monera (Whittaker put ALL unicellular eukaryotes in PROTISTA!)."
        ],
        "exam_tips": [
            "Deuteromycetes = 'Fungi Imperfecti' because ONLY asexual/vegetative phases (conidia) are known (Alternaria, Colletotrichum, Trichoderma).",
            "Heterocysts in Nostoc and Anabaena (Cyanobacteria) fix atmospheric nitrogen."
        ],
        "flashcards": [
            ("What distinguishes Viroids from Prions?", "Viroids (Diener, 1971) are free low-MW infectious RNA lacking a protein coat; Prions are misfolded infectious proteins lacking any nucleic acid."),
            ("Which organisms are the 'chief producers in the oceans' and form diatomaceous earth?", "Diatoms (Chrysophytes in Kingdom Protista) with overlapping silica cell walls."),
            ("Name the smallest known living cells that lack a cell wall and survive without oxygen.", "Mycoplasma (Monera)."),
            ("In which fungal classes does a distinct Dikaryophase (n + n) occur?", "Ascomycetes (sac fungi) and Basidiomycetes (club fungi).")
        ],
        "mcqs": [
            ("Which infectious agent consists ONLY of abnormally folded protein without any RNA or DNA?",
             ["Virus", "Viroid", "Prion", "Bacteriophage"], 2,
             "Prions are misfolded infectious proteins causing BSE (mad cow disease) and Cr-Jacob disease (CJD).", "Prions vs Viroids"),
            ("Red tides in coastal seas are caused by rapid multiplication of:",
             ["Diatoms", "Gonyaulax (Dinoflagellates)", "Euglena", "Nostoc"], 1,
             "Red dinoflagellates like Gonyaulax multiply rapidly and release toxins harmful to marine fishes.", "Protista: Dinoflagellates"),
            ("Which fungus is widely used in biochemical and genetic research (often called the Drosophila of the plant kingdom)?",
             ["Agaricus", "Neurospora", "Albugo", "Rhizopus"], 1,
             "Neurospora (an Ascomycete) was used by Beadle & Tatum for the one-gene-one-enzyme hypothesis.", "Ascomycetes examples")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 3,
        "chapter_name": "Plant Kingdom",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo103.pdf",
        "diagram_key": "bio_reproduction_embryo",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Algae classes (Chlorophyceae, Phaeophyceae, Rhodophyceae), Bryophytes (liverworts & mosses), Pteridophytes (heterospory), Gymnosperms (naked seeds), and Angiosperms.",
        "formulas": [
            {"name": "Algae Pigments & Stored Food", "expression": "Green: Chl a,b (Starch) | Brown: Chl a,c, Fucoxanthin (Mannitol/Laminarin) | Red: Chl a,d, Phycoerythrin (Floridean starch)", "units": "table"},
            {"name": "Dominant Phase Evolution", "expression": "Algae/Bryo: Gametophyte(n)  ->  Pterido/Gymno/Angio: Sporophyte(2n)", "units": "life cycle"},
        ],
        "key_points": [
            "Red algae (Rhodophyceae: Polysiphonia, Porphyra, Gracilaria, Gelidium) have NO flagellated/motile stages at all, store floridean starch (amylopectin-like), and yield Agar-agar!",
            "Bryophytes are 'amphibians of the plant kingdom' (require water for male gametes); Sphagnum (peat moss) holds water for trans-shipment.",
            "Pteridophytes are the FIRST terrestrial vascular plants (xylem & phloem); Selaginella and Salvinia are HETEROSPOROUS (precursor to seed habit!).",
            "Gymnosperms (Cycas = coralloid roots with N2-fixing cyanobacteria & dioecious; Pinus = mycorrhizal roots & monoecious) have HAPLOID endosperm formed BEFORE fertilization!",
            "Sequoia (giant redwood) is one of the tallest tree species; Wolffia is the smallest angiosperm."
        ],
        "common_traps": [
            "Confusing Cycas (unbranched stem, dioecious, coralloid roots) with Pinus (branched stem, monoecious, mycorrhizal roots)!",
            "Thinking Gymnosperm endosperm is triploid (3n) like Angiosperms — Gymnosperm endosperm is HAPLOID (n)!"
        ],
        "exam_tips": [
            "Memorize NCERT Table 3.1 (Algae divisions, pigments, stored food, flagella number) word-for-word — guaranteed NEET MCQ!",
            "Gemma cups (asexual green multicellular buds) occur in Marchantia (liverwort); Protonema stage occurs in Mosses (Funaria, Polytrichum, Sphagnum)."
        ],
        "flashcards": [
            ("Which two Pteridophyte genera are heterosporous (important precursor to seed habit)?", "Selaginella and Salvinia (producing microspores and megaspores)."),
            ("Contrast the roots and sexuality of Cycas vs Pinus.", "Cycas: coralloid roots (with N2-fixing cyanobacteria), unbranched stem, dioecious. Pinus: mycorrhizal roots (fungus), branched stem, monoecious."),
            ("What are the stored food and major pigments of Red Algae (Rhodophyceae)?", "Floridean starch; Chlorophyll a, d and r-phycoerythrin. Completely lack motile flagellated gametes!"),
            ("What is the ploidy of endosperm in Gymnosperms vs Angiosperms?", "Gymnosperms: Haploid (n), pre-fertilization. Angiosperms: Triploid (3n), post-double-fertilization.")
        ],
        "mcqs": [
            ("Agar-agar used in microbiology culture media and ice creams is commercially obtained from:",
             ["Sargassum and Laminaria", "Gelidium and Gracilaria", "Chlorella and Spirulina", "Volvox and Ulothrix"], 1,
             "Gelidium and Gracilaria are marine red algae (Rhodophyceae) yielding agar.", "Algae economic uses"),
            ("Which pair of Pteridophytes exhibits heterospory?",
             ["Lycopodium and Equisetum", "Selaginella and Salvinia", "Psilotum and Pteris", "Dryopteris and Adiantum"], 1,
             "Selaginella and Salvinia produce two distinct spore sizes (micro- and megaspores).", "Heterospory in Pteridophytes"),
            ("Gemmae for asexual reproduction are characteristically found in:",
             ["Mosses like Funaria", "Liverworts like Marchantia", "Pteridophytes like Fern", "Gymnosperms like Cycas"], 1,
             "Marchantia thallus bears green multicellular asexual buds inside gemma cups.", "Bryophyta: Liverworts")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 4,
        "chapter_name": "Animal Kingdom",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo104.pdf",
        "diagram_key": "bio_cell",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Symmetry, germ layers, coelom types (acoelomate, pseudocoelomate, coelomate), non-chordate phyla Porifera to Hemichordata, and Chordata classes Cyclostomata to Mammalia.",
        "formulas": [
            {"name": "Unique Phylum Signature Organs", "expression": "Porifera: Choanocytes | Cnidaria: Cnidoblasts | Ctenophora: Comb plates | Platy: Flame cells | Echinoderm: Water vascular system", "units": "phyla"},
            {"name": "Vertebrate Heart Chambers", "expression": "Pisces: 2 | Amphibia/Reptilia: 3 (Crocodile: 4!) | Aves/Mammalia: 4", "units": "anatomy"},
        ],
        "key_points": [
            "Aschelminthes (roundworms: Ascaris, Wuchereria) are the ONLY PSEUDOCOELOMATE phylum; Platyhelminthes are acoelomate; Annelida onward are true coelomates!",
            "Arthropoda is the largest phylum (chitinous exoskeleton, jointed appendages, Malpighian tubules); Mollusca is the second largest (radula feeding organ, mantle).",
            "Echinodermata adults have RADIAL symmetry while their larvae are BILATERALLY symmetrical; exclusively marine with water vascular system (tube feet).",
            "Chondrichthyes (sharks: cartilaginous, placoid scales, no air bladder -> must swim constantly, claspers) vs Osteichthyes (bony, cycloid/ctenoid scales, operculum & air bladder).",
            "Aves have pneumatic (hollow air-filled) bones, crop & gizzard, homeothermic; Mammals have mammary glands, hair, pinna (Ornithorhynchus = egg-laying oviparous mammal!)."
        ],
        "common_traps": [
            "Confusing Water Canal System (Porifera/sponges!) with Water Vascular System (Echinodermata/starfish!)!",
            "Assuming all reptiles have 3-chambered hearts (Crocodiles have a 4-chambered heart!) or all mammals are viviparous (Platypus/Ornithorhynchus is oviparous!)."
        ],
        "exam_tips": [
            "Memorize Metamerism (true segmentation) = ONLY Annelida, Arthropoda, and Chordata!",
            "Ctenophora (sea walnuts/comb jellies) are exclusively marine, show bioluminescence, and reproduce EXCLUSIVELY sexually!"
        ],
        "flashcards": [
            ("Distinguish Water Canal System from Water Vascular System by phylum.", "Water Canal System = Porifera (choanocytes, ostia -> spongocoel -> osculum). Water Vascular System = Echinodermata (tube feet for locomotion/food/respiration)."),
            ("Which phylum is pseudocoelomate and which three phyla show true metameric segmentation?", "Pseudocoelomate: Aschelminthes. True segmentation (metamerism): Annelida, Arthropoda, Chordata."),
            ("Name two key differences between Cartilaginous fishes (Chondrichthyes) and Bony fishes (Osteichthyes).", "Chondrichthyes: ventral mouth, placoid scales, no operculum, NO air bladder. Osteichthyes: terminal mouth, cycloid/ctenoid scales, operculum + air bladder."),
            ("What are the unique features of Cyclostomata (Petromyzon / Lamprey)?", "Jawless circular sucking mouth, 6–15 gill slits, scales & paired fins absent, anadromous (migrate to fresh water to spawn, then die).")
        ],
        "mcqs": [
            ("Bioluminescence and eight external rows of ciliated comb plates are exclusive hallmarks of:",
             ["Coelenterata", "Ctenophora", "Porifera", "Echinodermata"], 1,
             "Ctenophores (Pleurobrachia, Ctenoplana) possess 8 ciliated comb plates and well-marked bioluminescence.", "Phylum Ctenophora"),
            ("Which reptile possesses a completely four-chambered heart?",
             ["Chameleon", "Crocodilus", "Chelone (Turtle)", "Naja (Cobra)"], 1,
             "Crocodiles are the classic NCERT reptilian exception with a 4-chambered heart.", "Vertebrate heart chambers"),
            ("Flame cells (solenocytes) for osmoregulation and excretion belong to:",
             ["Annelida", "Platyhelminthes", "Arthropoda", "Mollusca"], 1,
             "Flatworms (Platyhelminthes: Taenia, Fasciola, Planaria) excrete via flame cells.", "Excretory structures across phyla")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 5,
        "chapter_name": "Morphology of Flowering Plants",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo105.pdf",
        "diagram_key": "bio_reproduction_embryo",
        "exam_tags": ["Class 11", "NEET", "IISER"],
        "summary": "Root/stem/leaf modifications, racemose vs cymose inflorescence, aestivation (valvate/twisted/imbricate/vexillary), placentation types, fruit/seed structure, and Solanaceae/Fabaceae/Brassicaceae floral formulas.",
        "formulas": [
            {"name": "Placentation NCERT Examples", "expression": "Marginal (Pea) | Axile (China rose, Tomato, Lemon) | Parietal (Mustard, Argemone) | Free central (Dianthus, Primrose) | Basal (Sunflower, Marigold)", "units": "examples"},
            {"name": "Aestivation Examples", "expression": "Valvate (Calotropis) | Twisted (China rose, Cotton, Ladyfinger) | Imbricate (Cassia, Gulmohur) | Vexillary (Pea, Bean)", "units": "examples"},
        ],
        "key_points": [
            "Hypogynous flower (superior ovary): Mustard, China rose, Brinjal; Perigynous (half-inferior): Plum, Rose, Peach; Epigynous (inferior ovary): Guava, Cucumber, Ray florets of Sunflower!",
            "Androecium cohesion: Monoadelphous (China rose), Diadelphous (Pea: 9+1), Polyadelphous (Citrus); Epipetalous (Brinjal), Epiphyllous (Lily).",
            "In Parietal placentation of Mustard/Brassicaceae, a false septum (replum) makes the one-chambered ovary two-chambered!",
            "Endospermic (albuminous) seeds: Castor (dicot!), Maize, Wheat, Coconut; Non-endospermic: Pea, Bean, Gram, Orchid (monocot!).",
            "In monocot seed (Maize), the single shield-shaped cotyledon is the Scutellum, enclosed plumule = Coleoptile, enclosed radicle = Coleorhiza, proteinaceous layer = Aleurone (3n)."
        ],
        "common_traps": [
            "Calling Castor non-endospermic because it is a dicot (Castor IS endospermic; Orchid is a non-endospermic monocot!).",
            "Swapping Perigynous (Plum, Rose, Peach) with Epigynous (Guava, Cucumber, Sunflower ray florets)."
        ],
        "exam_tips": [
            "Memorize EVERY NCERT example for aestivation, placentation, and ovary position — 2–3 direct NEET questions every single year!",
            "Coconut & Mango are Drupes (stony endocarp); in Coconut the mesocarp is fibrous, in Mango the mesocarp is fleshy edible."
        ],
        "flashcards": [
            ("List the exact NCERT examples for Free Central and Basal placentation.", "Free central: Dianthus and Primrose. Basal: Sunflower and Marigold."),
            ("What are the NCERT examples of Hypogynous, Perigynous, and Epigynous flowers?", "Hypogynous (superior): Mustard, China rose, Brinjal. Perigynous: Plum, Rose, Peach. Epigynous (inferior): Guava, Cucumber, Sunflower ray florets."),
            ("What is the single shield-shaped cotyledon of a monocot embryo called, and what encloses its plumule and radicle?", "Cotyledon = Scutellum; Plumule sheath = Coleoptile; Radicle sheath = Coleorhiza."),
            ("Name a dicot seed that is endospermic and a monocot seed that is non-endospermic.", "Endospermic dicot: Castor. Non-endospermic monocot: Orchids.")
        ],
        "mcqs": [
            ("Vexillary (papilionaceous) aestivation and diadelphous (9+1) stamens are characteristic of:",
             ["Solanaceae", "Fabaceae (Pea/Bean)", "Liliaceae", "Brassicaceae"], 1,
             "Pea and Bean have 1 standard + 2 wings + 2 fused keel petals (vexillary) and (9)+1 stamens.", "Fabaceae diagnostics"),
            ("An inferior ovary (epigynous flower) is observed in:",
             ["Mustard and Brinjal", "Plum and Rose", "Guava and Cucumber", "China rose and Pea"], 2,
             "Thalamus encloses and fuses completely with the ovary in Guava, Cucumber, and ray florets of Sunflower.", "Ovary position"),
            ("Free-central placentation is found in:",
             ["Mustard and Argemone", "Dianthus and Primrose", "Sunflower and Marigold", "China rose and Tomato"], 1,
             "Ovules sit on a central axis without septa in Dianthus and Primrose.", "Placentation examples")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 6,
        "chapter_name": "Anatomy of Flowering Plants",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo106.pdf",
        "diagram_key": "bio_photosynthesis",
        "exam_tags": ["Class 11", "NEET", "IISER"],
        "summary": "Tissue systems (epidermal, ground, vascular), stomatal apparatus (kidney vs dumbbell guard cells), vascular bundles (radial/conjoint, open/closed), and dicot vs monocot root/stem/leaf anatomy.",
        "formulas": [
            {"name": "Protoxylem Position Rule", "expression": "Roots: EXARCH (protoxylem outside)  |  Stems: ENDARCH (protoxylem inside)", "units": "anatomy"},
            {"name": "Dicot vs Monocot Vascular Bundles", "expression": "Dicot Stem: Conjoint, Open (cambium), Ring | Monocot Stem: Conjoint, Closed, Scattered", "units": "anatomy"},
        ],
        "key_points": [
            "Guard cells are bean/kidney-shaped in DICOTS and DUMBBELL-shaped in GRASSES (monocots); guard cells contain chloroplasts!",
            "Roots have RADIAL vascular bundles and EXARCH xylem; Stems have CONJOINT bundles and ENDARCH xylem.",
            "Casparian strips (waxy Suberin thickenings) occur on radial & tangential walls of root ENDODERMIS, blocking apoplastic water entry.",
            "Dicot root has 2–4 xylem patches (diarch to tetrarch) and small pith; Monocot root is POLYARCH (> 6 xylem bundles) with a LARGE pith!",
            "Bulliform (motor) cells in upper epidermis of monocot (grass) leaves curl the leaf inward during water stress to reduce transpiration."
        ],
        "common_traps": [
            "Swapping Exarch (Roots) and Endarch (Stems)!",
            "Thinking Monocot stems have cambium (they have CLOSED vascular bundles without cambium, hence no true secondary growth!)."
        ],
        "exam_tips": [
            "Remember Monocot Leaf = Isobilateral (stomata on both surfaces, undifferentiated mesophyll, bulliform cells); Dicot Leaf = Dorsiventral (spongy + palisade parenchyma, more stomata on lower/abaxial surface).",
            "Conjunctive tissue lies between xylem and phloem in roots; pericycle gives rise to lateral roots."
        ],
        "flashcards": [
            ("How do guard cell shapes differ between dicots and grasses (monocots)?", "Dicots have bean/kidney-shaped guard cells; grasses (monocots) have dumbbell-shaped guard cells."),
            ("What is the function of Bulliform cells in grass leaves?", "Large empty colourless adaxial epidermal cells that become flaccid during water stress, causing leaves to curl inward and cut transpiration."),
            ("What waxy substance forms the Casparian strips in root endodermis?", "Suberin (impermeable to water, forcing solutes through symplastic endodermal membranes)."),
            ("Contrast xylem bundle count and pith size in Dicot Root vs Monocot Root.", "Dicot root: 2–4 xylem bundles, small/inconspicuous pith. Monocot root: polyarch (>6 bundles), large well-developed pith.")
        ],
        "mcqs": [
            ("Casparian strips made of suberin are characteristically located in the:",
             ["Root epidermis", "Root endodermis", "Stem pericycle", "Leaf mesophyll"], 1,
             "Radial and tangential walls of root endodermis contain water-impermeable suberin Casparian strips.", "Root endodermis"),
            ("Conjoint, collateral, CLOSED vascular bundles scattered in ground tissue identify a:",
             ["Dicot stem", "Monocot stem", "Dicot root", "Monocot root"], 1,
             "Monocot stems lack cambium (closed bundles) and show scattered vascular bundles with sclerenchymatous bundle sheath.", "Monocot stem anatomy"),
            ("In flowering plants, the protoxylem is EXARCH in:",
             ["Stems only", "Roots only", "Leaves only", "Both roots and stems"], 1,
             "Roots always exhibit exarch protoxylem (towards periphery); stems exhibit endarch protoxylem (towards pith).", "Exarch vs Endarch")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 7,
        "chapter_name": "Structural Organisation in Animals",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo107.pdf",
        "diagram_key": "bio_heart",
        "exam_tags": ["Class 11", "NEET", "IISER"],
        "summary": "Epithelial, connective, muscular & neural tissues, cell junctions (tight/adhering/gap), and detailed morphology & organ systems of Frog (Rana tigrina).",
        "formulas": [
            {"name": "Frog Heart & Circulation", "expression": "3 Chambers (2 Atria + 1 Ventricle) + Sinus Venosus + Conus Arteriosus; Nucleated RBCs", "units": "frog"},
            {"name": "Frog Cranial Nerves & Excretion", "expression": "10 pairs Cranial Nerves | Ureotelic (Mesonephric kidneys) | Bidder's canal in males", "units": "frog"},
        ],
        "key_points": [
            "RATIONALIZED NCERT FOCUS: Frog (Rana tigrina) is heavily tested in NEET 2024–2026! Remember male frogs have vocal sacs AND copulatory pads on the 1st digit of forelimbs!",
            "Frog respiration: Cutaneous (skin, ALWAYS active in water & hibernation/aestivation), Buccal, and Pulmonary (lungs on land).",
            "In male frogs, 10–12 vasa efferentia enter the kidney and open into Bidder's canal -> urinogenital duct -> cloaca!",
            "Cell junctions: Tight junctions stop leakage; Adhering junctions cement cells; Gap junctions allow rapid ion/small-molecule cytoplasmic transfer.",
            "Areolar & Adipose = loose connective tissue; Tendons (muscle to bone) & Ligaments (bone to bone) = dense regular connective tissue."
        ],
        "common_traps": [
            "Forgetting that frog RBCs are NUCLEATED and biconvex (unlike human mature RBCs which are enucleated biconcave!).",
            "Saying frog has 12 pairs of cranial nerves (mammals/amniotes have 12; Frogs have 10 pairs!)."
        ],
        "exam_tips": [
            "Frog has BOTH hepatic portal system AND renal portal system (humans lack a renal portal system!).",
            "Ciliated epithelium lines bronchioles & fallopian tubes; brush-border cuboidal epithelium lines PCT of nephron."
        ],
        "flashcards": [
            ("How can a male frog (Rana tigrina) be distinguished externally from a female frog?", "Males possess sound-producing vocal sacs AND a copulatory (nuptial) pad on the first digit of the forelimbs."),
            ("What is Bidder's canal in male frogs?", "A longitudinal canal inside the male frog kidney that receives sperm from vasa efferentia and passes it into the urinogenital duct."),
            ("How many pairs of cranial nerves and heart chambers does a frog have?", "10 pairs of cranial nerves; 3 heart chambers (2 atria, 1 ventricle) with sinus venosus and conus arteriosus."),
            ("Compare the roles of Tight, Adhering, and Gap junctions in animal epithelium.", "Tight: prevent leakage across tissue. Adhering: mechanically cement neighboring cells. Gap: rapid cytoplasmic exchange of ions/small molecules.")
        ],
        "mcqs": [
            ("In male frogs, sperms pass from the testes through vasa efferentia into the kidney and enter:",
             ["Sinus venosus", "Bidder's canal", "Cloacal aperture directly", "Hepatic portal vein"], 1,
             "Vasa efferentia (10–12) enter the kidney and open into Bidder's canal, communicating with the urinogenital duct.", "Male frog reproductive anatomy"),
            ("During hibernation and aestivation, frogs respire exclusively through:",
             ["Lungs", "Buccal cavity", "Moist skin (Cutaneous respiration)", "Gills"], 2,
             "During winter/summer sleep, frogs rely solely on cutaneous gaseous exchange across moist skin.", "Frog respiration"),
            ("Which cell junction facilitates rapid direct transfer of ions and small molecules between adjacent cells?",
             ["Tight junction", "Adhering junction", "Gap junction", "Desmosome"], 2,
             "Gap junctions form cytoplasmic channels connecting neighboring cells.", "Epithelial cell junctions")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 8,
        "chapter_name": "Cell: The Unit of Life",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo108.pdf",
        "diagram_key": "bio_cell",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Cell theory (Schleiden, Schwann, Virchow), prokaryotic vs eukaryotic cells, Fluid Mosaic Membrane (Singer & Nicolson), endomembrane system (ER, Golgi, Lysosomes, Vacuoles), mitochondria/plastids, cytoskeleton, cilia/flagella (9+2), and chromosomes.",
        "formulas": [
            {"name": "Endomembrane System (Coordinated 4)", "expression": "ER + Golgi Apparatus + Lysosomes + Vacuoles", "units": "organelles"},
            {"name": "Microtubule Axoneme vs Centriole", "expression": "Cilia/Flagella: 9 + 2 array  |  Centriole (Cartwheel): 9 + 0 triplets", "units": "structure"},
        ],
        "key_points": [
            "Rudolf Virchow (1855) added 'Omnis cellula-e cellula' (new cells arise from pre-existing cells) to Cell Theory.",
            "Mitochondria, Chloroplasts, and Peroxisomes are NOT part of the endomembrane system!",
            "Membrane-less organelles: Ribosomes (70S in prokaryotes/mitochondria/chloroplasts; 80S in eukaryotic cytoplasm), Centrosome/Centrioles, Nucleolus.",
            "Golgi apparatus is the chief site for synthesis of GLYCOPROTEINS and GLYCOLIPIDS (cis = forming face, trans = maturing face).",
            "Chromosome types by centromere position: Metacentric (middle), Sub-metacentric (slightly off), Acrocentric (near end), Telocentric (terminal)."
        ],
        "common_traps": [
            "Including Peroxisomes or Mitochondria in the Endomembrane system (ONLY ER, Golgi, Lysosomes, Vacuoles!).",
            "Mixing up 70S subunits (50S + 30S = 70S) and 80S subunits (60S + 40S = 80S) — Svedberg units don't add arithmetically!"
        ],
        "exam_tips": [
            "Bacterial Mesosomes (plasma membrane infoldings) aid cell wall formation, DNA replication, respiration & secretion.",
            "Tonoplast (single vacuole membrane in plants) actively pumps ions AGAINST concentration gradient into the vacuole!"
        ],
        "flashcards": [
            ("Which four organelles constitute the Endomembrane System, and why are mitochondria excluded?", "ER, Golgi apparatus, Lysosomes, and Vacuoles (their functions are coordinated). Mitochondria, chloroplasts & peroxisomes function independently."),
            ("What are the two ribosomal subunit combinations in prokaryotes vs eukaryotes?", "Prokaryotes (and mitochondria/chloroplasts): 70S = 50S + 30S. Eukaryote cytosol: 80S = 60S + 40S."),
            ("What is the specific biochemical role of the Golgi apparatus?", "Packaging materials AND chief site of formation of glycoproteins and glycolipids."),
            ("Contrast the microtubule arrangement in Cilia/Flagella vs Centrioles.", "Cilia/Flagella axoneme = 9+2 (9 doublets + 2 central singlets). Centriole = 9+0 cartwheel (9 peripheral triplets, 0 central).")
        ],
        "mcqs": [
            ("Which organelle is NOT part of the eukaryotic endomembrane system?",
             ["Endoplasmic reticulum", "Golgi complex", "Peroxisome", "Lysosome"], 2,
             "Only ER, Golgi, Lysosomes, and Vacuoles form the endomembrane system; peroxisomes are excluded.", "Endomembrane system"),
            ("The primary site of synthesis of glycoproteins and glycolipids in eukaryotic cells is:",
             ["Smooth ER", "Golgi apparatus", "Lysosome", "Peroxisome"], 1,
             "Golgi cisternae modify ER proteins/lipids into glycoproteins and glycolipids.", "Golgi function"),
            ("Which organelle lacks a surrounding lipid membrane completely?",
             ["Lysosome", "Vacuole", "Ribosome", "Peroxisome"], 2,
             "Ribosomes and centrioles are non-membrane-bound organelles.", "Membrane-less organelles")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 9,
        "chapter_name": "Biomolecules",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo109.pdf",
        "diagram_key": "chem_biomolecules",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Primary vs secondary metabolites, amino acids, lipids (acid-insoluble fraction!), polysaccharides (inulin, chitin, glycogen), nucleic acids, enzyme kinetics (K_m, competitive inhibition), and cofactors.",
        "formulas": [
            {"name": "Enzyme Michaelis Constant K_m", "expression": "K_m = [S] at which reaction velocity v = V_max / 2", "units": "M"},
            {"name": "Enzyme Inhibitor Effects", "expression": "Competitive (Malonate on Succinate DH): K_m ↑, V_max UNCHANGED", "units": "kinetics"},
        ],
        "key_points": [
            "Lipids have molecular weight < 800 Da YET appear in the ACID-INSOLUBLE (macromolecular) fraction because disrupted membrane vesicles do not dissolve in acid!",
            "Collagen is the most abundant protein in the ANIMAL world; RuBisCO is the most abundant protein in the ENTIRE BIOSPHERE!",
            "Inulin is a polymer of FRUCTOSE; Chitin (fungal wall / arthropod exoskeleton) is a homopolymer of N-acetylglucosamine (NAG); Cellulose lacks complex helices so it does NOT trap I2 (no blue colour!).",
            "Competitive inhibitor example from NCERT: Malonate closely resembles Succinate and competitively inhibits Succinate Dehydrogenase!",
            "Holoenzyme = Apoenzyme (protein) + Cofactor: (1) Prosthetic group (tightly bound organic, e.g. Haem in Peroxidase/Catalase), (2) Coenzyme (transient organic, e.g. NAD/NADP with Niacin), (3) Metal ion (Zn2+ in Carboxypeptidase!)."
        ],
        "common_traps": [
            "Calling Lipids 'biomacromolecules' (their MW is < 800 Da; they appear in the retentate solely due to water-insoluble vesicles!).",
            "Forgetting that Carboxypeptidase uses Zn2+ and Catalase/Peroxidase use Haem prosthetic group!"
        ],
        "exam_tips": [
            "Memorize NCERT Table 9.3 Secondary Metabolites: Alkaloids (Morphine, Codeine), Lectins (Concanavalin A), Drugs (Vinblastin, Curcumin), Toxins (Abrin, Ricin) — guaranteed NEET match!",
            "GLUT-4 is the protein that enables glucose transport into cells."
        ],
        "flashcards": [
            ("Why do lipids (< 800 Da) end up in the acid-insoluble fraction alongside true macromolecules?", "Grinding breaks lipid membranes into water-insoluble vesicles that cannot filter into the acid-soluble pool."),
            ("What are the most abundant proteins in (a) the animal world and (b) the whole biosphere?", "(a) Animal world: Collagen. (b) Whole biosphere: RuBisCO."),
            ("Give the NCERT example of Competitive Enzyme Inhibition.", "Malonate competitively inhibits Succinate Dehydrogenase by mimicking its substrate Succinate (raises apparent K_m, keeps V_max constant)."),
            ("Match cofactors to NCERT enzymes: Haem and Zn2+.", "Haem (prosthetic group) = Peroxidase & Catalase. Zn2+ (metal ion cofactor) = Carboxypeptidase & Carbonic anhydrase.")
        ],
        "mcqs": [
            ("Which secondary metabolite listed in NCERT is classified as a Lectin?",
             ["Morphine", "Concanavalin A", "Ricin", "Curcumin"], 1,
             "Concanavalin A is the NCERT Lectin; Abrin/Ricin are toxins; Vinblastin/Curcumin are drugs.", "NCERT Secondary Metabolites"),
            ("Inulin is a homopolysaccharide polymer of:",
             ["Glucose", "Fructose", "Galactose", "N-acetylglucosamine"], 1,
             "Inulin is a polymer of fructose; Chitin is a polymer of NAG.", "Polysaccharide monomers"),
            ("In competitive enzyme inhibition (like malonate on succinate dehydrogenase):",
             ["K_m increases and V_max stays constant", "K_m stays constant and V_max decreases", "Both K_m and V_max decrease", "Both increase"], 0,
             "Excess substrate can outcompete the inhibitor, so V_max is still reachable, while apparent K_m increases.", "Competitive inhibition kinetics")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 10,
        "chapter_name": "Cell Cycle and Cell Division",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo110.pdf",
        "diagram_key": "bio_cell_division",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Interphase (G1, S, G2, G0 quiescent stage), Mitosis phases (Prophase to Telophase + cytokinesis), Meiosis I (Prophase I five substages: Leptotene-Zygotene-Pachytene-Diplotene-Diakinesis), and Meiosis II.",
        "formulas": [
            {"name": "S-Phase DNA vs Chromosome Rule", "expression": "DNA doubles (2C -> 4C)  |  Chromosome number stays IDENTICAL (2n -> 2n)!", "units": "ploidy"},
            {"name": "Prophase I Order (L-Z-P-D-D)", "expression": "Leptotene -> Zygotene (Synapsis) -> Pachytene (Crossing over) -> Diplotene (Chiasmata) -> Diakinesis (Terminalisation)", "units": "meiosis"},
        ],
        "key_points": [
            "S-phase (Synthesis): DNA content DOUBLES (2C -> 4C) and animal centriole duplicates in cytoplasm, YET chromosome number DOES NOT increase (remains 2n)!",
            "Metaphase is the BEST stage to study chromosome morphology (spindle fibers attach to kinetochores on centromeres at equatorial plate).",
            "Anaphase splits centromeres and separates sister chromatids; in Meiosis I Anaphase I, HOMOLOGOUS chromosomes separate WITHOUT splitting centromeres!",
            "Prophase I landmarks: Zygotene = synaptonemal complex (bivalent/tetrad); Pachytene = recombination nodules & crossing over via RECOMBINASE; Diplotene = dissolution of synaptonemal complex & X-shaped chiasmata (can last months/years in vertebrate oocytes!); Diakinesis = terminalisation.",
            "G0 (quiescent) cells like adult heart cells remain METABOLICALLY ACTIVE, they merely stop proliferating unless called on."
        ],
        "common_traps": [
            "Thinking chromosome number doubles during S-phase (ONLY DNA amount doubles from 2C to 4C; 2n stays 2n!).",
            "Saying centromeres split during Anaphase I of Meiosis (centromeres split ONLY in Anaphase II and Mitotic Anaphase!)."
        ],
        "exam_tips": [
            "Mnemonic for Prophase I: Lazy Zebra Painted Dark Dots (Leptotene, Zygotene, Pachytene, Diplotene, Diakinesis) — tested EVERY SINGLE YEAR in NEET!",
            "Plant cytokinesis forms a centrifugal CELL PLATE (middle lamella); animal cytokinesis forms a centripetal plasma-membrane FURROW."
        ],
        "flashcards": [
            ("During S-phase, if a diploid cell has 2n = 16 chromosomes and 2C DNA, what does it have in G2 phase?", "Still 2n = 16 chromosomes, but 4C DNA content!"),
            ("Match the exact Prophase I substage to: (a) Synapsis, (b) Crossing over, (c) Chiasmata visibility, (d) Terminalisation.", "(a) Zygotene, (b) Pachytene (Recombinase), (c) Diplotene, (d) Diakinesis."),
            ("In which stage of Meiosis do centromeres actually split?", "Anaphase II (NOT Anaphase I, where whole homologous chromosomes separate!)."),
            ("Are cells in G0 (quiescent stage) metabolically inactive?", "NO! They remain fully metabolically active, only pausing cell division.")
        ],
        "mcqs": [
            ("Crossing over mediated by the enzyme recombinase occurs during which substage of Prophase I?",
             ["Leptotene", "Zygotene", "Pachytene", "Diplotene"], 2,
             "Recombination nodules appear and crossing over between non-sister chromatids happens in Pachytene.", "Prophase I substages"),
            ("Dissolution of the synaptonemal complex and visible X-shaped chiasmata mark:",
             ["Zygotene", "Pachytene", "Diplotene", "Diakinesis"], 2,
             "Diplotene begins with synaptonemal complex dissolution, leaving homologs joined at X-shaped chiasmata.", "Diplotene landmark"),
            ("A diploid cell has 2n = 24 chromosomes and 2C DNA in G1. Immediately after S-phase, its chromosome number and DNA content are:",
             ["48 and 4C", "24 and 4C", "24 and 2C", "12 and 4C"], 1,
             "S-phase duplicates DNA (2C -> 4C) while sister chromatids share one centromere (chromosome number stays 24).", "S-phase ploidy")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 11,
        "chapter_name": "Photosynthesis in Higher Plants",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo111.pdf",
        "diagram_key": "bio_photosynthesis",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Chloroplast pigments, Light Reaction (PS II P680, PS I P700, cyclic vs non-cyclic photophosphorylation, chemiosmosis), Calvin Cycle (C3), Hatch-Slack C4 pathway (Kranz anatomy), Photorespiration, and Blackman's Law.",
        "formulas": [
            {"name": "C3 Glucose Energy Cost", "expression": "6 CO2 + 18 ATP + 12 NADPH -> 1 Glucose (3 ATP + 2 NADPH per CO2)", "units": "stoich"},
            {"name": "C4 Glucose Energy Cost", "expression": "6 CO2 + 30 ATP + 12 NADPH -> 1 Glucose (5 ATP + 2 NADPH per CO2)", "units": "stoich"},
        ],
        "key_points": [
            "Non-cyclic photophosphorylation (thylakoid grana, PS II + PS I) yields ATP + NADPH + O2; Cyclic (stroma lamellae, ONLY PS I, lacks PS II & NADP reductase) yields ONLY ATP!",
            "Photolysis of H2O occurs on the INNER (lumen) side of the thylakoid membrane (using Mn2+ and Cl-), building a high proton [H+] gradient inside the thylakoid lumen!",
            "In C4 plants (Maize, Sorghum, Sugarcane): Mesophyll has PEPcase (primary acceptor PEP 3C -> OAA 4C, NO RuBisCO!); Bundle sheath has RuBisCO & Kranz anatomy -> ZERO photorespiration!",
            "Photorespiration (C2 cycle) occurs in Chloroplast -> Peroxisome -> Mitochondria in C3 plants, wasting ATP and releasing CO2 without making sugar.",
            "CO2 is the major limiting factor for photosynthesis in nature; C4 plants saturate around 360 μL/L whereas C3 plants respond beyond 450 μL/L."
        ],
        "common_traps": [
            "Forgetting that protons accumulate in the THYLAKOID LUMEN during photosynthesis (whereas in mitochondria they accumulate in the INTERMEMBRANE SPACE!).",
            "Saying Bundle Sheath cells of C4 plants contain PEPcase (PEPcase is in MESOPHYLL; RuBisCO is in BUNDLE SHEATH!)."
        ],
        "exam_tips": [
            "Calvin cycle ATP/NADPH breakdown per CO2: Carboxylation = 0; Reduction = 2 ATP + 2 NADPH; Regeneration of RuBP = 1 ATP! Total × 6 = 18 ATP + 12 NADPH!",
            "C4 adds 2 extra ATP per CO2 to regenerate PEP => 30 ATP + 12 NADPH per glucose!"
        ],
        "flashcards": [
            ("How many ATP and NADPH molecules are consumed to synthesize 1 molecule of Glucose in C3 vs C4 plants?", "C3: 18 ATP + 12 NADPH. C4: 30 ATP + 12 NADPH."),
            ("Where are PEPcase and RuBisCO spatially separated in C4 plants (Kranz anatomy)?", "PEPcase is in Mesophyll cells (fixes CO2 onto 3C PEP -> 4C OAA); RuBisCO is strictly in Bundle Sheath cells."),
            ("Why does Cyclic Photophosphorylation in stroma lamellae produce ONLY ATP and no NADPH or O2?", "Stroma lamellae lack both PS II (so no water splitting/O2) and NADP reductase enzyme."),
            ("Which three organelles cooperate during Photorespiration (C2 cycle) in C3 plants?", "Chloroplast, Peroxisome, and Mitochondrion.")
        ],
        "mcqs": [
            ("To synthesize one molecule of glucose via the Calvin (C3) cycle, the required number of ATP and NADPH molecules is:",
             ["12 ATP, 18 NADPH", "18 ATP, 12 NADPH", "30 ATP, 12 NADPH", "6 ATP, 12 NADPH"], 1,
             "Each CO2 takes 3 ATP + 2 NADPH => 6 turns take 18 ATP + 12 NADPH.", "Calvin cycle stoichiometry"),
            ("In C4 plants, the primary CO2 acceptor in mesophyll cells is:",
             ["RuBP (5C)", "PEP (3C)", "OAA (4C)", "3-PGA (3C)"], 1,
             "Phosphoenolpyruvate (PEP, 3-carbon) accepts CO2 via PEPcase to form 4-carbon Oxaloacetic acid (OAA).", "C4 primary acceptor"),
            ("During light reaction chemiosmosis in chloroplasts, protons accumulate in high concentration inside the:",
             ["Stroma", "Thylakoid lumen", "Intermembrane space", "Cytoplasm"], 1,
             "Water splitting and plastoquinone H+ translocation build high [H+] (low pH) inside the thylakoid lumen.", "Chloroplast chemiosmosis")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 12,
        "chapter_name": "Respiration in Plants",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo112.pdf",
        "diagram_key": "bio_respiration",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Glycolysis (EMP pathway), alcoholic vs lactic acid fermentation, Link reaction, TCA/Krebs cycle, mitochondrial ETC (Complexes I–V), ATP balance sheet (38 ATP), amphibolic pathway, and Respiratory Quotient (RQ).",
        "formulas": [
            {"name": "Aerobic ATP Yield (NCERT)", "expression": "Glycolysis (2 ATP + 2 NADH) + Link (2 NADH) + Krebs (2 GTP + 6 NADH + 2 FADH2) = 38 ATP", "units": "ATP/glu"},
            {"name": "Respiratory Quotient (RQ = CO2 / O2)", "expression": "Carbohydrates = 1.0 | Fats (Tripalmitin) = 0.7 | Proteins = 0.9 | Organic acids > 1", "units": "ratio"},
        ],
        "key_points": [
            "Glycolysis (10 enzyme steps in CYTOPLASM) occurs in ALL living organisms (aerobic & anaerobic), consumes 2 ATP and makes 4 ATP -> net 2 ATP + 2 NADH + 2 Pyruvate.",
            "Pyruvate dehydrogenase (Link reaction in mitochondrial matrix) requires Mg2+, NAD+, and CoA.",
            "Krebs Cycle (matrix): Succinyl-CoA -> Succinic acid is the ONLY substrate-level phosphorylation (1 GTP/ATP per turn); Succinate Dehydrogenase (Complex II) is embedded in the INNER MITOCHONDRIAL MEMBRANE!",
            "ETC Complexes: I = NADH DH, II = Succinate DH, III = Cyt bc1, IV = Cytochrome c oxidase (contains Cyt a, a3 & TWO Copper centers!), V = ATP Synthase (F0 channel + F1 catalytic headpiece); O2 is the final hydrogen acceptor!",
            "Respiration is an AMPHIBOLIC pathway (both catabolic breakdown and anabolic precursor supply like Acetyl-CoA for fats, α-ketoglutarate for amino acids)."
        ],
        "common_traps": [
            "Thinking Succinate Dehydrogenase floats in the matrix (it is the ONLY Krebs enzyme bound to the INNER mitochondrial membrane!).",
            "Saying Fermentation releases CO2 in skeletal muscle (Lactic acid fermentation releases ZERO CO2; ONLY Yeast alcoholic fermentation releases CO2!)."
        ],
        "exam_tips": [
            "Memorize ETC Complex IV = Cytochrome c oxidase with Cyt a, a3 + 2 Cu centers, and Cytochrome c is a mobile carrier on the OUTER surface of the inner membrane!",
            "RQ of Tripalmitin (2 C51H98O6 + 145 O2 -> 102 CO2 + 98 H2O) = 102/145 = 0.7!"
        ],
        "flashcards": [
            ("Which single Krebs cycle enzyme is embedded in the inner mitochondrial membrane instead of the matrix?", "Succinate dehydrogenase (Complex II of ETC)."),
            ("What are the Respiratory Quotient (RQ) values for Carbohydrates, Tripalmitin (Fat), Proteins, and Anaerobic respiration?", "Carbs = 1.0, Tripalmitin = 0.7, Proteins = 0.9, Anaerobic = ∞ (CO2 produced with 0 O2)."),
            ("In the mitochondrial ETC, what does Complex IV contain and what is the terminal electron acceptor?", "Cytochrome c oxidase containing cytochromes a, a3 and two copper centers; terminal acceptor is molecular Oxygen (O2 -> H2O)."),
            ("How many ATP are synthesized per NADH and per FADH2 according to NCERT oxidative phosphorylation?", "1 NADH -> 3 ATP; 1 FADH2 -> 2 ATP (giving 38 ATP net per glucose).")
        ],
        "mcqs": [
            ("The Respiratory Quotient (RQ) of tripalmitin (fat) during complete aerobic respiration is:",
             ["1.0", "0.9", "0.7", "1.3"], 2,
             "RQ = 102 CO2 / 145 O2 = 0.70.", "NCERT RQ table"),
            ("Which step of the Krebs cycle directly generates GTP/ATP by substrate-level phosphorylation?",
             ["Citrate to Isocitrate", "Succinyl-CoA to Succinic acid", "Malate to Oxaloacetate", "Fumarate to Malate"], 1,
             "Conversion of Succinyl-CoA to Succinic acid directly phosphorylates GDP -> GTP (coupled to ATP).", "Krebs SLP step"),
            ("In the Electron Transport System, Complex IV (Cytochrome c oxidase) contains:",
             ["FMN and Fe-S", "Cytochromes a, a3 and two Copper centers", "Succinate dehydrogenase", "F0-F1 ATPase"], 1,
             "Complex IV contains Cyt a, Cyt a3, and two Cu centers transferring electrons to O2.", "ETC Complexes")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 13,
        "chapter_name": "Plant Growth and Development",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo113.pdf",
        "diagram_key": "bio_plant_hormones",
        "exam_tags": ["Class 11", "NEET", "IISER"],
        "summary": "Arithmetic vs geometric growth curves, dedifferentiation/redifferentiation, plasticity (heterophylly in cotton/coriander/buttercup), and the five Plant Growth Regulators (Auxin, GA, Cytokinin, Ethylene, ABA).",
        "formulas": [
            {"name": "Arithmetic vs Geometric Growth", "expression": "L_t = L_0 + r t  (Linear)  |  W_1 = W_0 e^(r t)  (Exponential/Sigmoid)", "units": "growth"},
            {"name": "PGR Chemical Precursors", "expression": "Auxin: Indole | GA: Terpenes | Cytokinin: Adenine (Kinetin) | Ethylene: Gas | ABA: Carotenoids", "units": "chemistry"},
        ],
        "key_points": [
            "Auxins (IAA, IBA natural; NAA, 2,4-D synthetic): apical dominance, rooting in stem cuttings, parthenocarpy in TOMATOES, xylem differentiation, 2,4-D kills DICOT weeds without harming monocot lawns!",
            "Gibberellins (GA3 from fungus Gibberella fujikuroi / bakanae foolish seedling): bolting in beet/cabbages, speeds malting in brewing, boosts sugarcane yield by 20 tonnes/acre, hastens juvenile conifer maturity!",
            "Cytokinins (Kinetin from herring sperm DNA; Zeatin from corn kernels): cell division, overcomes apical dominance, delays leaf senescence (nutrient mobilization).",
            "Ethylene (gaseous, Ethephon source): climacteric fruit ripening, breaks peanut/potato dormancy, promotes FEMALE flowers in CUCUMBERS, thinning of cotton/cherry/walnut, rapid petiole elongation in deep-water rice!",
            "Abscisic Acid (ABA = stress hormone): closes stomata during water stress, induces seed dormancy, acts as a general ANTAGONIST to Gibberellins!"
        ],
        "common_traps": [
            "Saying Kinetin occurs naturally in plants (Kinetin was isolated from autoclaved herring sperm DNA and does NOT occur naturally in plants — Zeatin is natural!).",
            "Confusing environmental heterophylly (Buttercup/Ranunculus) with developmental heterophylly (Cotton, Coriander, Larkspur)!"
        ],
        "exam_tips": [
            "Every single NEET exam tests 1–2 direct PGR physiological matches (e.g., Bolting -> GA; Female cucumber flowers -> Ethylene; 2,4-D dicot weedicide -> Auxin; Stomatal closure -> ABA)!",
            "Differentiation -> Dedifferentiation (interfascicular cambium & cork cambium from parenchyma!) -> Redifferentiation (secondary xylem/phloem)."
        ],
        "flashcards": [
            ("Match each PGR to its chemical derivative class: Auxin, Gibberellin, Cytokinin, ABA.", "Auxin = Indole compounds; GA = Terpenes; Cytokinin = Adenine derivatives; ABA = Carotenoids."),
            ("Which hormone promotes bolting in rosette plants (beet/cabbage) and increases sugarcane yield?", "Gibberellins (GA3)."),
            ("Which hormone increases female flowers in cucumbers and is commercially applied as Ethephon?", "Ethylene (gaseous PGR)."),
            ("Why is 2,4-D used by gardeners to maintain weed-free lawns?", "Synthetic auxin 2,4-D selectively kills broad-leaved DICOT weeds without affecting mature monocot grasses.")
        ],
        "mcqs": [
            ("Which plant growth regulator promotes bolting (internode elongation just prior to flowering) in beet and cabbages?",
             ["Auxin", "Gibberellin", "Cytokinin", "Abscisic acid"], 1,
             "Gibberellins trigger internode elongation (bolting) in rosette plants.", "Gibberellin applications"),
            ("Which hormone acts as a stress hormone and general antagonist to Gibberellins?",
             ["Ethylene", "Auxin", "Abscisic acid (ABA)", "Zeatin"], 2,
             "ABA triggers stomatal closure under drought stress and induces seed dormancy, opposing GA.", "ABA functions"),
            ("Spraying of which PGR promotes female flowers in cucumbers, thereby increasing yield?",
             ["GA3", "Ethylene (Ethephon)", "2,4-D", "ABA"], 1,
             "Ethylene promotes femaleness in cucumbers and hastens fruit ripening in tomatoes and apples.", "Ethylene effects")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 14,
        "chapter_name": "Breathing and Exchange of Gases",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo114.pdf",
        "diagram_key": "bio_heart",
        "exam_tags": ["Class 11", "NEET", "IISER"],
        "summary": "Mechanism of breathing, spirometric lung volumes & capacities (TV, IRV, ERV, RV, VC, TLC), partial pressures, sigmoid O2-Hb dissociation curve, CO2 bicarbonate transport, and respiratory disorders.",
        "formulas": [
            {"name": "NCERT Spirometry Volumes", "expression": "TV = 500 mL | IRV = 2500-3000 mL | ERV = 1000-1100 mL | RV = 1100-1200 mL", "units": "mL"},
            {"name": "Lung Capacities", "expression": "IC = TV+IRV | EC = TV+ERV | FRC = ERV+RV | VC = ERV+TV+IRV | TLC = VC+RV", "units": "mL"},
        ],
        "key_points": [
            "Normal inspiration is ACTIVE (diaphragm contracts & flattens, external intercostals lift ribs -> intrapulmonary pressure drops below atmospheric); normal expiration is PASSIVE relaxation!",
            "O2 transport: 97% as oxyhaemoglobin (each Hb binds 4 O2; sigmoid curve), 3% dissolved in plasma. Every 100 mL oxygenated blood delivers ~5 mL O2 to tissues!",
            "CO2 transport: 70% as BICARBONATE (HCO3-, via Carbonic Anhydrase in RBCs!), 20–25% as carbamino-haemoglobin, 7% dissolved in plasma. Every 100 mL deoxygenated blood delivers ~4 mL CO2 to alveoli!",
            "Factors shifting O2-Hb curve RIGHT (favouring dissociation in tissues): low pO2, HIGH pCO2, HIGH H+ (low pH), HIGH temperature! Left shift in alveoli = opposite!",
            "Pneumotaxic centre in PONS moderates the respiratory rhythm centre in MEDULLA (reduces inspiration duration); chemosensitive area responds primarily to CO2 & H+ (role of O2 is quite insignificant!)."
        ],
        "common_traps": [
            "Confusing Functional Residual Capacity (FRC = ERV + RV) with Vital Capacity (VC = IRV + TV + ERV, excludes RV!).",
            "Thinking O2 concentration drives breathing rhythm in medulla (CO2 and H+ are the primary signals!)."
        ],
        "exam_tips": [
            "Partial pressures table (mm Hg): Alveoli (pO2=104, pCO2=40), Oxygenated blood (95, 40), Tissues/Deoxygenated blood (40, 45) — memorize this 3-row table!",
            "Emphysema = chronic damage to ALVEOLAR WALLS reducing respiratory surface (chief cause: cigarette smoking)."
        ],
        "flashcards": [
            ("Write the exact formulas for Functional Residual Capacity (FRC), Vital Capacity (VC), and Total Lung Capacity (TLC).", "FRC = ERV + RV; VC = ERV + TV + IRV; TLC = RV + ERV + TV + IRV (or VC + RV)."),
            ("What exact percentage of CO2 is transported as bicarbonate, carbamino-Hb, and dissolved in plasma?", "70% as bicarbonate (HCO3-), 20–25% as carbamino-haemoglobin, and 7% dissolved in plasma."),
            ("What four tissue conditions favour dissociation of O2 from oxyhaemoglobin (Right Shift)?", "Low pO2, High pCO2, High H+ (low pH), and High Temperature."),
            ("Where are the Respiratory Rhythm Centre and Pneumotaxic Centre located in the brain?", "Respiratory Rhythm Centre: Medulla oblongata. Pneumotaxic Centre: Pons.")
        ],
        "mcqs": [
            ("The volume of air that remains in the lungs after a normal expiration is called Functional Residual Capacity (FRC), equal to:",
             ["TV + IRV", "ERV + RV", "TV + ERV", "IRV + ERV + TV"], 1,
             "After normal expiration, both ERV and RV remain in the lungs => FRC = ERV + RV.", "Lung capacities"),
            ("Approximately 70% of carbon dioxide absorbed by blood is transported to the lungs as:",
             ["Carbamino-haemoglobin", "Dissolved CO2 gas", "Bicarbonate ions (HCO3-)", "Carbonic acid"], 2,
             "RBC carbonic anhydrase rapidly converts CO2 + H2O -> H2CO3 -> HCO3- + H+ (~70% of CO2 transport).", "CO2 transport"),
            ("Which condition in the alveoli favours formation of oxyhaemoglobin?",
             ["High pO2, low pCO2, low H+, low temperature", "Low pO2, high pCO2, high H+, high temperature", "High pO2, high pCO2, high H+", "Low pO2, low pCO2, low H+"], 0,
             "Alveoli have high pO2 (104 mmHg), low pCO2 (40 mmHg), lower H+ (higher pH), and lower temperature.", "Oxyhaemoglobin binding")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 15,
        "chapter_name": "Body Fluids and Circulation",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo115.pdf",
        "diagram_key": "bio_heart",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Blood plasma & formed elements (WBC types), ABO & Rh blood grouping (erythroblastosis foetalis), clotting cascade (Ca2+, thrombin, fibrin), cardiac cycle (0.8 s), ECG waves (P-QRS-T), and double circulation.",
        "formulas": [
            {"name": "Cardiac Output", "expression": "CO = Stroke Volume (70 mL) × Heart Rate (72 bpm) ≈ 5040 mL/min (~5 L/min)", "units": "mL/min"},
            {"name": "WBC Abundance Order (Never Let Monkeys Eat Bananas)", "expression": "Neutrophils (60-65%) > Lymphocytes (20-25%) > Monocytes (6-8%) > Eosinophils (2-3%) > Basophils (0.5-1%)", "units": "%"},
        ],
        "key_points": [
            "Serum = Plasma MINUS Clotting Factors! Fibrinogen (clotting), Globulins (defense), Albumins (osmotic balance).",
            "Basophils secrete histamine, serotonin, heparin (inflammatory reactions); Eosinophils resist infections & allergic reactions; Neutrophils & Monocytes are phagocytic!",
            "Erythroblastosis foetalis occurs when an Rh-NEGATIVE mother carries a 2nd Rh-POSITIVE fetus -> prevented by administering anti-Rh antibodies (RhoGAM) right after 1st delivery!",
            "Cardiac cycle (0.8 s): 'Lub' (1st heart sound) = closure of Tricuspid & Bicuspid valves (ventricular systole start); 'Dub' (2nd sound) = closure of Semilunar valves!",
            "ECG: P-wave = atrial depolarization; QRS complex = ventricular depolarization (counting QRS gives heart rate!); T-wave = ventricular repolarization (end of T-wave marks end of systole!)."
        ],
        "common_traps": [
            "Thinking the end of QRS marks the end of ventricular systole (END OF T-WAVE marks the end of systole!).",
            "Swapping Tricuspid (RIGHT atrium-ventricle) and Bicuspid/Mitral (LEFT atrium-ventricle) valves!"
        ],
        "exam_tips": [
            "Remember blood group O is universal donor (no A/B antigens on RBC) and AB is universal recipient (no anti-A/anti-B antibodies in plasma).",
            "Calcium ions (Ca2+) play an essential role in converting prothrombin -> thrombin (via thrombokinase) and blood clotting!"
        ],
        "flashcards": [
            ("What exact physiological events do the P-wave, QRS complex, and T-wave of an ECG represent?", "P = Atrial depolarization; QRS = Ventricular depolarization; T = Ventricular repolarization (end of T-wave marks end of systole)."),
            ("What causes the 'Lub' and 'Dub' heart sounds?", "Lub (S1): closure of tricuspid and bicuspid (AV) valves. Dub (S2): closure of aortic and pulmonary semilunar valves."),
            ("What is the difference between Blood Plasma and Blood Serum?", "Serum is blood plasma WITHOUT clotting factors (fibrinogen removed)."),
            ("What is the most abundant and least abundant WBC in human blood?", "Most abundant: Neutrophils (60–65%). Least abundant: Basophils (0.5–1%).")
        ],
        "mcqs": [
            ("In a standard ECG, the QRS complex represents:",
             ["Atrial depolarization", "Ventricular depolarization", "Ventricular repolarization", "Atrial repolarization"], 1,
             "QRS complex corresponds to depolarization of ventricles initiating ventricular contraction.", "ECG wave meanings"),
            ("Which white blood cells secrete histamine, serotonin, and heparin during inflammatory reactions?",
             ["Neutrophils", "Eosinophils", "Basophils", "Monocytes"], 2,
             "Basophils (0.5–1% of WBCs) release histamine, serotonin, and heparin.", "WBC functions"),
            ("If a person's stroke volume is 70 mL and heart rate is 80 beats/min, their cardiac output is:",
             ["5000 mL/min", "5600 mL/min", "4800 mL/min", "6400 mL/min"], 1,
             "CO = 70 × 80 = 5600 mL/min = 5.6 L/min.", "CO = SV × HR")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 16,
        "chapter_name": "Excretory Products and their Elimination",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo116.pdf",
        "diagram_key": "bio_nephron",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Ammonotelism/Ureotelism/Uricotelism, nephron structure (cortical vs juxtamedullary), GFR & ultrafiltration, tubular reabsorption/secretion, counter-current mechanism, RAAS, ADH & ANF regulation.",
        "formulas": [
            {"name": "Glomerular Filtration Rate (GFR)", "expression": "125 mL/min = 180 L/day  ->  99% reabsorbed -> ~1.5 L urine/day", "units": "rate"},
            {"name": "Medullary Osmolarity Gradient", "expression": "300 mOsmol/L (Cortex)  ->  1200 mOsmol/L (Inner Medulla)", "units": "mOsmol/L"},
        ],
        "key_points": [
            "Nitrogenous waste toxicity (highest to lowest) & water needed: Ammonia (bony fishes, aquatic amphibians) > Urea (mammals, terrestrial amphibians, marine fishes) > Uric acid (birds, reptiles, land snails, insects!).",
            "PCT (cuboidal brush border) reabsorbs nearly ALL essential nutrients (100% glucose/amino acids) and 70–80% of electrolytes & water.",
            "Loop of Henle: Descending limb is permeable to WATER (impermeable to electrolytes -> filtrate concentrates); Ascending limb is IMPERMEABLE to water (NaCl transported out -> filtrate dilutes)!",
            "Counter-current mechanism operates between Loop of Henle and Vasa Recta (using NaCl and small amounts of Urea), producing urine up to 4× concentrated (1200 mOsmol/L).",
            "RAAS (Renin from JG cells -> Angiotensin II vasoconstrictor -> Aldosterone reabsorbs Na+/H2O -> raises BP) is directly CHECKED by ANF (Atrial Natriuretic Factor from heart atria, causes vasodilation -> lowers BP)!"
        ],
        "common_traps": [
            "Reversing the permeability of Descending vs Ascending limbs of Loop of Henle (Descending = Water out; Ascending = Salt out, water-impermeable!).",
            "Thinking ANF raises blood pressure (ANF LOWERS blood pressure by vasodilation — opposing RAAS!)."
        ],
        "exam_tips": [
            "Presence of Glucose (Glycosuria) and Ketone bodies (Ketonuria) in urine are classic clinical indicators of Diabetes Mellitus!",
            "Remember Juxtamedullary nephrons have VERY LONG loops of Henle extending deep into the medulla (critical for water conservation)."
        ],
        "flashcards": [
            ("Contrast the permeability of the Descending Limb vs Ascending Limb of the Loop of Henle.", "Descending: permeable to water, almost impermeable to electrolytes. Ascending: impermeable to water, allows NaCl transport out."),
            ("How does ANF (Atrial Natriuretic Factor) act as a check on the Renin-Angiotensin (RAAS) mechanism?", "Increased blood flow to heart atria releases ANF, which causes vasodilation and DECREASES blood pressure (antagonizing Angiotensin II/RAAS)."),
            ("Give examples of Ammonotelic, Ureotelic, and Uricotelic animals.", "Ammonotelic: bony fishes, aquatic insects. Ureotelic: mammals, marine fishes, frogs. Uricotelic: birds, reptiles, land snails, terrestrial insects."),
            ("What two solutes maintain the 300 -> 1200 mOsmol/L medullary osmolarity gradient?", "NaCl and Urea (transported via Loop of Henle, Vasa Recta, and Collecting Duct).")
        ],
        "mcqs": [
            ("Which segment of the nephron is completely impermeable to water while actively transporting NaCl into the medullary interstitium?",
             ["PCT", "Descending limb of Loop of Henle", "Ascending limb of Loop of Henle", "Collecting duct"], 2,
             "The thick ascending limb is waterproof and pumps out NaCl, diluting the tubular filtrate.", "Loop of Henle permeabilities"),
            ("Which hormone released by heart atria causes vasodilation and lowers blood pressure to oppose RAAS?",
             ["Renin", "Aldosterone", "ADH", "ANF (Atrial Natriuretic Factor)"], 3,
             "ANF acts as the physiological check on the Renin-Angiotensin-Aldosterone System.", "ANF vs RAAS"),
            ("Presence of glucose and ketone bodies in human urine is indicative of:",
             ["Uremia", "Diabetes mellitus", "Diabetes insipidus", "Glomerulonephritis"], 1,
             "Glycosuria + Ketonuria are diagnostic markers of Diabetes mellitus (insulin deficiency).", "Excretory disorders")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 17,
        "chapter_name": "Locomotion and Movement",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo117.pdf",
        "diagram_key": "bio_neuron",
        "exam_tags": ["Class 11", "NEET", "IISER"],
        "summary": "Skeletal/visceral/cardiac muscles, sarcomere ultrastructure (A-band, I-band, H-zone, Z-line), Sliding Filament Theory (Ca2+ binds Troponin), human skeleton (206 bones), joints, and muscular disorders.",
        "formulas": [
            {"name": "Human Skeleton Count (206 Bones)", "expression": "Axial = 80 (Skull 29, Vert 26, Sternum 1, Ribs 24)  |  Appendicular = 126 (Limbs 120 + Girdles 6)", "units": "bones"},
            {"name": "Rib Cage Breakdown (12 Pairs)", "expression": "True (1-7) | False/Vertebrochondral (8-10) | Floating (11-12)", "units": "pairs"},
        ],
        "key_points": [
            "Sarcomere (functional unit between two consecutive Z-lines): during contraction, I-band SHORTENS, H-zone DISAPPEARS, Z-lines move closer, while A-BAND LENGTH REMAINS COMPLETELY CONSTANT!",
            "Ca2+ released from Sarcoplasmic Reticulum binds to a subunit of TROPONIN on actin filaments, unmasking myosin-binding sites on actin!",
            "White muscle fibers have low myoglobin, few mitochondria, HIGH sarcoplasmic reticulum (anaerobic); Red fibers have high myoglobin & abundant mitochondria (aerobic).",
            "Joints: Fibrous (skull sutures — immovable), Cartilaginous (adjacent vertebrae — limited), Synovial (ball & socket: humerus-pectoral; hinge: knee; pivot: atlas-axis; gliding: carpals; saddle: carpal & metacarpal of thumb!).",
            "Disorders: Myasthenia gravis (AUTOIMMUNE affecting neuromuscular junction), Muscular dystrophy (GENETIC progressive degeneration), Tetany (low Ca2+ rapid spasms), Gout (uric acid crystals in joints), Osteoporosis (low estrogen in post-menopausal women)."
        ],
        "common_traps": [
            "Saying the A-band shortens during muscle contraction (ONLY I-band and H-zone shorten; A-band stays CONSTANT!).",
            "Confusing Myasthenia gravis (autoimmune) with Muscular dystrophy (genetic)!"
        ],
        "exam_tips": [
            "Vertebral formula of adult human: C7 T12 L5 S(1-fused) C(1-fused) = 26 vertebrae; Glenoid cavity articulates Humerus; Acetabulum articulates Femur!",
            "Memorize EVERY synovial joint example from NCERT — Saddle joint (thumb carpal-metacarpal) and Pivot joint (atlas-axis) are NEET staples!"
        ],
        "flashcards": [
            ("During skeletal muscle contraction, which sarcomere bands shorten and which band remains unchanged?", "I-band and H-zone shorten (H-zone may disappear); the A-band length remains strictly CONSTANT."),
            ("Which exact protein does Ca2+ bind to initiate actin-myosin cross-bridge formation?", "Troponin (a subunit of troponin on thin actin filaments), removing the tropomyosin mask from myosin-binding sites."),
            ("Classify the 12 pairs of human ribs into True, False, and Floating.", "1–7: True (vertebrosternal); 8–10: False (vertebrochondral, join 7th rib); 11–12: Floating."),
            ("Distinguish Myasthenia gravis, Muscular dystrophy, Tetany, and Gout.", "Myasthenia gravis = autoimmune NMJ; Muscular dystrophy = genetic; Tetany = low Ca2+ spasms; Gout = uric acid crystal accumulation in joints.")
        ],
        "mcqs": [
            ("During skeletal muscle contraction according to the Sliding Filament Theory:",
             ["A-band shortens", "I-band retains length", "A-band retains length while I-band shortens", "Actin filaments shorten"], 2,
             "Filaments slide past each other without shortening themselves; A-band stays constant while I-band & H-zone shrink.", "Sliding filament theory"),
            ("The joint between the Atlas and Axis vertebrae, and between the Carpal and Metacarpal of the thumb, are respectively:",
             ["Pivot and Saddle", "Hinge and Gliding", "Ball-and-socket and Pivot", "Saddle and Hinge"], 0,
             "Atlas-Axis = Pivot joint; Carpal-Metacarpal of thumb = Saddle joint.", "Synovial joint types"),
            ("Which muscular disorder is an AUTOIMMUNE disease affecting the neuromuscular junction?",
             ["Muscular dystrophy", "Tetany", "Myasthenia gravis", "Osteoporosis"], 2,
             "Myasthenia gravis involves autoantibodies attacking acetylcholine receptors at the NMJ.", "Muscular disorders")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 18,
        "chapter_name": "Neural Control and Coordination",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo118.pdf",
        "diagram_key": "bio_neuron",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Neuron types (multipolar/bipolar/unipolar), resting potential (-70 mV), Na+/K+ pump, action potential depolarization/repolarization, electrical vs chemical synapses, and human brain regions.",
        "formulas": [
            {"name": "Sodium-Potassium ATPase Pump", "expression": "3 Na+ OUT  :  2 K+ IN  (per ATP, maintains -70 mV resting state)", "units": "ions"},
            {"name": "Action Potential Sequence", "expression": "Resting (-70 mV) -> Na+ Influx (Depol. +35 mV) -> K+ Efflux (Repol.) -> Resting", "units": "mV"},
        ],
        "key_points": [
            "Neuron types: Multipolar (cerebral cortex), Bipolar (retina of eye), Unipolar (usually embryonic stage only!).",
            "Nissl's granules (protein synthesis) are present in cell body & dendrites, ABSENT in the axon; Myelinated CNS fibers use OLIGODENDROCYTES, PNS fibers use SCHWANN CELLS!",
            "Resting axolemma is more permeable to K+ and nearly impermeable to Na+; rapid Na+ influx causes depolarization; K+ efflux restores resting potential (repolarization).",
            "Electrical synapses are rare in humans (very fast, direct current flow); Chemical synapses release neurotransmitters (e.g. Acetylcholine) across synaptic cleft into postsynaptic receptors.",
            "Brain landmarks: Corpus callosum connects cerebral hemispheres; Hypothalamus controls body temperature, hunger & thirst; Limbic system + hypothalamus regulate emotions/motivation; Medulla controls respiration, cardiovascular reflexes & gastric secretions!"
        ],
        "common_traps": [
            "Swapping Na+/K+ pump stoichiometry (it pumps 3 Na+ OUT and 2 K+ IN, NOT 2 Na+ out!).",
            "Saying Nissl's granules exist inside the axon (they are strictly in cell body & dendrites!)."
        ],
        "exam_tips": [
            "Corpora quadrigemina = four round swellings on the dorsal portion of the MIDBRAIN; Arbor vitae / convoluted balance center = Cerebellum (Hindbrain).",
            "Remember Thalamus is the major coordinating relay center for sensory AND motor signaling!"
        ],
        "flashcards": [
            ("How many Na+ and K+ ions are pumped by the Na+/K+-ATPase pump to maintain resting membrane potential?", "3 Na+ ions pumped OUTWARD for every 2 K+ ions pumped INWARD."),
            ("Where in the human body are Unipolar, Bipolar, and Multipolar neurons characteristically found?", "Unipolar: embryonic stage. Bipolar: retina of eye. Multipolar: cerebral cortex."),
            ("What are the primary homeostatic functions of the Hypothalamus?", "Thermoregulation (body temperature), urge for eating (hunger) and drinking (thirst), plus neurosecretory hypothalamic hormones."),
            ("What structure connects the left and right cerebral hemispheres?", "Corpus callosum (a tract of myelinated nerve fibers).")
        ],
        "mcqs": [
            ("During depolarization of a neuronal membrane, there is a rapid:",
             ["Influx of K+", "Efflux of Na+", "Influx of Na+", "Efflux of K+"], 2,
             "Stimulus opens voltage-gated Na+ channels causing rapid Na+ influx, reversing polarity inside to positive.", "Action potential depolarization"),
            ("The urge for eating, drinking, and thermoregulation of the human body are controlled by the:",
             ["Thalamus", "Hypothalamus", "Cerebellum", "Pons"], 1,
             "Hypothalamus sits at the base of the thalamus and governs body temperature, hunger, and thirst.", "Forebrain functions"),
            ("Bipolar neurons with one axon and one dendrite are characteristically found in the:",
             ["Cerebral cortex", "Embryonic stage", "Retina of the eye", "Spinal cord"], 2,
             "Retina of the eye contains bipolar neurons.", "Neuron classification")
        ]
    },
    {
        "subject": "Biology", "class_level": "11", "chapter_number": 19,
        "chapter_name": "Chemical Coordination and Integration",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/kebo119.pdf",
        "diagram_key": "bio_immunity",
        "exam_tags": ["Class 11", "NEET", "IISER", "NEST"],
        "summary": "Hypothalamus-Pituitary axis, Pineal (melatonin), Thyroid (T3/T4/TCT), Parathyroid (PTH), Thymus, Adrenal cortex & medulla, Pancreas (Islets of Langerhans), Gonads, GI hormones, and hormone receptor mechanisms.",
        "formulas": [
            {"name": "Blood Calcium Antagonists", "expression": "PTH (Parathyroid): Hypercalcemic (Ca2+ ↑)  |  TCT (Thyrocalcitonin): Hypocalcemic (Ca2+ ↓)", "units": "Ca2+"},
            {"name": "Blood Glucose Antagonists", "expression": "Glucagon (α-cells): Hyperglycemic  |  Insulin (β-cells): Hypoglycemic", "units": "glucose"},
        ],
        "key_points": [
            "Posterior pituitary (Neurohypophysis) does NOT synthesize Oxytocin & ADH (Vasopressin) — they are synthesized in the HYPOTHALAMUS and transported axonally to posterior pituitary for storage & release!",
            "Deficiency of ADH causes Diabetes INSIPIDUS (dilute urine, NO glucose in urine!); deficiency of Insulin causes Diabetes MELLITUS (glucose & ketones in urine!).",
            "Adrenal Cortex 3 zones (outside -> inside, GFR): Zona Glomerulosa (Mineralocorticoids: Aldosterone), Zona Fasciculata (Glucocorticoids: Cortisol), Zona Reticularis (Androgens). Medulla secretes Catecholamines (Adrenaline/Noradrenaline).",
            "Water-soluble peptide/protein hormones (Insulin, FSH, LH, Adrenaline) bind MEMBRANE-BOUND receptors generating 2nd messengers (cAMP, IP3, Ca2+); Lipid-soluble STEROID & IODOTHYRONINE hormones enter cells and bind INTRACELLULAR/NUCLEAR receptors to regulate gene expression!",
            "Thymus secretes Thymosins (T-lymphocyte differentiation) and degenerates in old age, weakening elderly immunity; Erythropoietin from JG cells of kidney stimulates RBC production."
        ],
        "common_traps": [
            "Saying Oxytocin and ADH are synthesized by the Posterior Pituitary (they are synthesized in the HYPOTHALAMUS!).",
            "Classifying Thyroid hormones (T3/T4) as membrane-receptor hormones (iodothyronines act via INTRACELLULAR nuclear receptors like steroids!)."
        ],
        "exam_tips": [
            "4 GI Tract hormones (NCERT): Gastrin (HCl/pepsinogen), Secretin (exocrine pancreas H2O & HCO3-), CCK (pancreatic enzymes & bile from gall bladder), GIP (inhibits gastric secretion)!",
            "Acromegaly = excess GH in middle-aged ADULTS; Gigantism = excess GH in childhood; Cretinism = hypothyroidism during pregnancy; Exophthalmic goitre (Graves' disease) = hyperthyroidism!"
        ],
        "flashcards": [
            ("Where are Oxytocin and Vasopressin (ADH) actually synthesized?", "In the neurosecretory cells of the HYPOTHALAMUS, then transported axonally to the Posterior Pituitary for release."),
            ("Which hormone classes act via intracellular receptors (regulating gene expression) vs membrane receptors (cAMP/IP3/Ca2+)?", "Intracellular: Steroid hormones (cortisol, estrogen, testosterone) & Iodothyronines (T3/T4). Membrane-bound: Peptide/protein & catecholamine hormones (FSH, insulin, adrenaline)."),
            ("Distinguish Diabetes Insipidus from Diabetes Mellitus.", "Diabetes Insipidus = ADH deficiency (water loss, dilute urine, no sugar). Diabetes Mellitus = Insulin deficiency (hyperglycemia, glycosuria, ketonuria)."),
            ("Name the four gastrointestinal peptide hormones and CCK's exact targets.", "Gastrin, Secretin, CCK (acts on BOTH pancreas for enzymes & gall bladder for bile!), and GIP.")
        ],
        "mcqs": [
            ("Which hormone acts via an intracellular receptor directly regulating gene expression rather than a membrane-bound second messenger?",
             ["FSH", "Insulin", "Estrogen", "Epinephrine"], 2,
             "Steroid hormones (estrogen, progesterone, testosterone, cortisol) and thyroid hormones bind intracellular receptors.", "Hormone receptor mechanism"),
            ("Cholecystokinin (CCK) acts on:",
             ["Gastric glands only", "Pancreas and gall bladder", "Kidney tubules", "Adrenal cortex"], 1,
             "CCK stimulates secretion of pancreatic enzymes from pancreas and bile juice from gall bladder.", "GI tract hormones"),
            ("Deficiency of ADH (Vasopressin) leads to diminished water reabsorption and causes:",
             ["Diabetes mellitus", "Diabetes insipidus", "Addison's disease", "Graves' disease"], 1,
             "Hyposecretion of ADH causes Diabetes insipidus (diuresis without glycosuria).", "ADH deficiency")
        ]
    },
    # ===================== CLASS 12 (lebo101..lebo113) =====================
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 1,
        "chapter_name": "Sexual Reproduction in Flowering Plants",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo101.pdf",
        "diagram_key": "bio_reproduction_embryo",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Microsporogenesis (tapetum, sporopollenin), megasporogenesis (7-celled 8-nucleate embryo sac), pollination agents & outbreeding devices, Double Fertilization, endosperm/embryo development, apomixis & polyembryony.",
        "formulas": [
            {"name": "Angiosperm Embryo Sac", "expression": "7 Cells, 8 Nuclei (3 Antipodals + 1 Central Cell w/ 2 Polar Nuclei + 1 Egg + 2 Synergids)", "units": "count"},
            {"name": "Double Fertilization Products", "expression": "Syngamy: n + n -> Zygote (2n)  |  Triple Fusion: n + 2n -> PEN (3n)", "units": "ploidy"},
        ],
        "key_points": [
            "Pollen exine is made of SPOROPOLLENIN (most resistant known organic material, withstands strong acids/alkalis/enzymes); intine is cellulose + pectin; Tapetum nourishes pollen and is multinucleate!",
            "60% of angiosperms shed pollen at the 2-celled stage (vegetative + generative cell); 40% at the 3-celled stage (generative cell divides into 2 male gametes).",
            "Filiform apparatus in SYNERGIDS guides the pollen tube into the embryo sac!",
            "Geitonogamy (same plant, different flower) is functionally cross-pollination YET genetically equivalent to autogamy; Xenogamy is the ONLY pollination bringing genetically different pollen!",
            "True fruits develop solely from ovary; False fruits (Apple, Strawberry, Cashew) also involve THALAMUS; Banana is naturally parthenocarpic (seedless); Black pepper & Beet retain persistent nucellus (PERISPERM)!"
        ],
        "common_traps": [
            "Saying Water Hyacinth and Water Lily are water-pollinated (both emerge above water and are pollinated by INSECTS OR WIND — Vallisneria, Hydrilla, Zostera are true water-pollinated!).",
            "Confusing Perisperm (persistent diploid nucellus in Black pepper & Beet) with Pericarp (fruit wall)!"
        ],
        "exam_tips": [
            "In artificial hybridisation, Emasculation (anther removal) is required ONLY for bisexual female parents, NOT for unisexual female flowers (bagging is needed for BOTH!).",
            "Apomixis (e.g., Asteraceae & grasses) mimics sexual reproduction to produce seeds WITHOUT fertilization — keeps hybrid vigour locked across generations!"
        ],
        "flashcards": [
            ("How are Water Hyacinth and Water Lily pollinated?", "By INSECTS or WIND (NOT water!), because their flowers emerge well above the water surface."),
            ("What is the role of the Filiform apparatus and where is it located?", "Cellular thickenings at the micropylar tip of the SYNERGIDS that guide the pollen tube into the embryo sac."),
            ("Distinguish Geitonogamy from Xenogamy.", "Geitonogamy transfers pollen to another flower on the SAME plant (genetically autogamy); Xenogamy transfers to a DIFFERENT plant (only source of genetic variation)."),
            ("Give NCERT examples of False Fruits and Perispermic Seeds.", "False fruits (thalamus): Apple, Strawberry, Cashew. Perisperm (persistent nucellus): Black pepper, Beet.")
        ],
        "mcqs": [
            ("The mature Polygonum-type angiosperm embryo sac is:",
             ["8-celled, 7-nucleate", "7-celled, 8-nucleate", "7-celled, 7-nucleate", "8-celled, 8-nucleate"], 1,
             "3 antipodals + 2 synergids + 1 egg + 1 large binucleate central cell = 7 cells, 8 nuclei.", "Embryo sac structure"),
            ("Which organic polymer makes the pollen grain exine almost indestructible as fossils?",
             ["Suberin", "Lignin", "Sporopollenin", "Pectin"], 2,
             "Sporopollenin resists high temperatures, strong acids, alkalis, and all known degrading enzymes.", "Pollen wall chemistry"),
            ("Residual persistent nucellus (perisperm) is found in seeds of:",
             ["Pea and Groundnut", "Black pepper and Beet", "Apple and Cashew", "Wheat and Maize"], 1,
             "Black pepper and beet retain a diploid nutritive perisperm.", "Perisperm examples")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 2,
        "chapter_name": "Human Reproduction",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo102.pdf",
        "diagram_key": "bio_cell_division",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Male & female reproductive tracts, spermatogenesis vs oogenesis (hormonal control by LH/FSH/Leydig/Sertoli), menstrual cycle phases, fertilization (ampulla), blastocyst implantation, placenta hormones & parturition.",
        "formulas": [
            {"name": "Male Hormone Targets", "expression": "LH -> Leydig cells (Androgens)  |  FSH -> Sertoli cells (Spermiogenesis factors)", "units": "endocrine"},
            {"name": "Gamete Yield per Primary Gametocyte", "expression": "1 Primary Spermatocyte -> 4 Sperms  |  1 Primary Oocyte -> 1 Ovum + Polar bodies", "units": "meiosis"},
        ],
        "key_points": [
            "Spermiogenesis = transformation of spermatids into spermatozoa; Spermiation = release of sperm heads from Sertoli cells into seminiferous tubule lumen!",
            "Oogenesis begins during EMBRYONIC development (arrested at Prophase I/Diplotene); Secondary oocyte arrests at METAPHASE II until sperm entry triggers completion of Meiosis II!",
            "Menstrual cycle (28 days): LH surge around Day 14 ruptures Graafian follicle -> ovulation -> Corpus Luteum secretes PROGESTERONE to maintain endometrium!",
            "Fertilization occurs specifically in the AMPULLARY region of the fallopian tube; Zona pellucida blocks polyspermy upon entry of 1st sperm!",
            "Placenta is an endocrine tissue producing hCG, hPL, estrogens, progestogens (and ovary secretes RELAXIN in late pregnancy); hCG, hPL & relaxin are produced ONLY during pregnancy! Colostrum is rich in IgA antibodies."
        ],
        "common_traps": [
            "Confusing Spermiogenesis (maturation into sperm) with Spermiation (release from Sertoli cells)!",
            "Thinking Estrogen and Progesterone are produced ONLY during pregnancy (ONLY hCG, hPL, and Relaxin are pregnancy-exclusive!)."
        ],
        "exam_tips": [
            "Embryonic milestones (NCERT): 1 month = heart formed; 2 months = limbs & digits; 12 weeks (1st trimester) = major organ systems; 5th month = first movements & head hair; 24 weeks = fine body hair, eyelids separate, eyelashes!",
            "Foetal ejection reflex triggers maternal PITUITARY OXYTOCIN release (positive feedback parturition!)."
        ],
        "flashcards": [
            ("Distinguish the exact targets of LH and FSH in the human testis.", "LH acts on Leydig (interstitial) cells to secrete androgens/testosterone; FSH acts on Sertoli cells to assist spermiogenesis."),
            ("At which exact meiotic stage is the human secondary oocyte arrested prior to fertilization?", "Metaphase II (it finishes Meiosis II only upon entry of a sperm!)."),
            ("Which three hormones are produced in women EXCLUSIVELY during pregnancy?", "hCG (human chorionic gonadotropin), hPL (human placental lactogen), and Relaxin."),
            ("What triggers ovulation on Day 14 of a 28-day menstrual cycle, and which structure then secretes Progesterone?", "The mid-cycle LH surge ruptures the Graafian follicle; the transformed Corpus Luteum secretes large amounts of Progesterone.")
        ],
        "mcqs": [
            ("The release of mature spermatozoa from the Sertoli cells into the lumen of seminiferous tubules is called:",
             ["Spermatogenesis", "Spermiogenesis", "Spermiation", "Capacitation"], 2,
             "Spermiation is the release from Sertoli cells; spermiogenesis is differentiation of spermatids into sperms.", "Spermatogenesis terms"),
            ("Which set of hormones is produced in women ONLY during pregnancy?",
             ["Estrogen, Progesterone, LH", "hCG, hPL, Relaxin", "Oxytocin, Prolactin, Estrogen", "FSH, LH, Progesterone"], 1,
             "hCG and hPL (placenta) plus Relaxin (ovary) are exclusive to pregnancy.", "Pregnancy-specific hormones"),
            ("Fertilization of the human ovum normally occurs in which part of the Fallopian tube?",
             ["Infundibulum", "Ampulla", "Isthmus", "Fimbriae"], 1,
             "Sperm meets ovum in the ampullary region of the fallopian tube.", "Site of fertilization")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 3,
        "chapter_name": "Reproductive Health",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo103.pdf",
        "diagram_key": "bio_reproduction_embryo",
        "exam_tags": ["Class 12", "NEET", "IISER"],
        "summary": "Amniocentesis, contraceptive methods (natural, barriers, IUDs: Lippes loop/CuT/LNG-20, oral pills/Saheli, vasectomy/tubectomy), MTP, STIs, and Assisted Reproductive Technologies (IVF-ET, ZIFT, IUT, GIFT, ICSI).",
        "formulas": [
            {"name": "IUD Three Categories", "expression": "Non-medicated: Lippes loop | Cu-releasing: CuT, Cu7, Multiload 375 | Hormone: Progestasert, LNG-20", "units": "IUDs"},
            {"name": "ART Transfer Threshold", "expression": "Up to 8 blastomeres -> ZIFT (Fallopian tube)  |  > 8 blastomeres -> IUT (Uterus)", "units": "ART"},
        ],
        "key_points": [
            "Copper ions from Cu-releasing IUDs (CuT, Cu7, Multiload 375) suppress SPERM MOTILITY and fertilizing capacity; Hormone IUDs (LNG-20, Progestasert) make the uterus unsuitable for implantation and cervix hostile to sperms!",
            "Saheli (developed at CDRI, Lucknow) is a NON-STEROIDAL, 'once-a-week' oral contraceptive pill with very few side effects!",
            "Lactational amenorrhea is effective up to a maximum of 6 months following parturition during intense breastfeeding.",
            "Three INCURABLE viral STIs (NCERT): Hepatitis-B, Genital Herpes, and HIV infection (all others are curable if detected early!).",
            "GIFT (Gamete Intra Fallopian Transfer) transfers an OVUM from a donor into a woman who cannot produce ova yet can provide a suitable environment for fertilization (IN VIVO fertilization!); ZIFT/IUT/ICSI involve IN VITRO fertilization!"
        ],
        "common_traps": [
            "Putting GIFT under In-Vitro Fertilization (GIFT transfers gametes so fertilization occurs INSIDE the body — in vivo!).",
            "Swapping ZIFT (<= 8 blastomeres into Fallopian tube) and IUT (> 8 blastomeres into Uterus)!"
        ],
        "exam_tips": [
            "Memorize all three IUD categories and their exact modes of action — one of the highest-frequency NEET Chapter 3 questions!",
            "Emergency contraception (progestogens / progestogen-estrogen / IUD) is effective within 72 hours of unprotected intercourse."
        ],
        "flashcards": [
            ("Classify Lippes loop, Multiload 375, and LNG-20 into the three NCERT IUD categories.", "Lippes loop = Non-medicated; Multiload 375 = Copper-releasing; LNG-20 = Hormone-releasing."),
            ("What distinguishes ZIFT from IUT in test-tube baby (IVF-ET) procedures?", "ZIFT transfers zygote or early embryo up to 8 blastomeres into the Fallopian tube; IUT transfers embryos with > 8 blastomeres directly into the Uterus."),
            ("Which three STIs highlighted in NCERT are NOT completely curable?", "Hepatitis-B, Genital Herpes, and HIV infection."),
            ("What makes 'Saheli' unique among oral contraceptive pills?", "Developed at CDRI Lucknow, it is a NON-STEROIDAL preparation taken just once a week with high contraceptive value and minimal side effects.")
        ],
        "mcqs": [
            ("Which of the following is a hormone-releasing Intra Uterine Device (IUD)?",
             ["Lippes loop", "Cu7", "Multiload 375", "LNG-20"], 3,
             "Progestasert and LNG-20 are hormone-releasing IUDs.", "IUD classification"),
            ("In Assisted Reproductive Technology, an embryo with MORE than 8 blastomeres is transferred into the uterus by:",
             ["ZIFT", "IUT", "GIFT", "ICSI"], 1,
             "IUT (Intra Uterine Transfer) places > 8-blastomere embryos into the uterus.", "ART blastomere threshold"),
            ("Which set lists the three STIs that are NOT completely curable?",
             ["Gonorrhoea, Syphilis, Chlamydiasis", "Hepatitis-B, Genital Herpes, HIV", "Trichomoniasis, Syphilis, HIV", "Genital warts, Syphilis, Herpes"], 1,
             "Hepatitis-B, Genital Herpes, and HIV are viral STIs without a complete cure.", "Incurable STIs")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 4,
        "chapter_name": "Principles of Inheritance and Variation",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo104.pdf",
        "diagram_key": "bio_mendel",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Mendel's laws (7 pea traits), test cross, incomplete dominance (Snapdragon), co-dominance & multiple alleles (ABO), polygenic inheritance, pleiotropy, Morgan's Drosophila linkage, sex determination (XX-XY, ZZ-ZW, haplodiploid), and Mendelian vs chromosomal disorders.",
        "formulas": [
            {"name": "Gamete Types Formula", "expression": "2^n  (where n = number of heterozygous gene pairs)", "units": "count"},
            {"name": "ABO Blood Group Genotypes/Phenotypes", "expression": "3 Alleles (IA, IB, i) -> 6 Genotypes, 4 Phenotypes", "units": "count"},
        ],
        "key_points": [
            "Incomplete dominance (Snapdragon/Antirrhinum & Mirabilis): F2 phenotypic AND genotypic ratio are BOTH 1 : 2 : 1!",
            "Pleiotropy (1 gene -> multiple phenotypes): Phenylketonuria (mental retardation + reduced hair/skin pigmentation) and Starch synthesis (B/b) in pea seeds (large/small starch grains = incomplete dominance; round/wrinkled = complete dominance!).",
            "Morgan's Drosophila crosses: tight linkage (yellow body + white eye = 1.3% recombination) vs loose linkage (white eye + miniature wing = 37.2% recombination); Alfred Sturtevant created the first genetic map using recombination frequencies!",
            "Sex determination: Male heterogamety (XX-XY humans/Drosophila, XX-XO grasshoppers); FEMALE heterogamety (ZZ-ZW BIRDS!); Haplodiploidy (Honeybees: male drones = haploid 16 from unfertilized eggs via parthenogenesis, have grandfathers & grandsons, NO father or sons!).",
            "Mendelian disorders: Sickle-cell anemia (autosomal recessive, β-globin 6th codon GAG -> GUG, Glu -> Val!), Thalassemia (quantitative defect, α on chr 16, β on chr 11), Haemophilia & Colour blindness (X-linked recessive). Chromosomal: Down (trisomy 21), Klinefelter (47, XXY), Turner (45, XO)!"
        ],
        "common_traps": [
            "Confusing Sickle-cell anemia (QUALITATIVE defect — abnormal globin) with Thalassemia (QUANTITATIVE defect — too few globin chains)!",
            "Saying male birds are heterogametic (in Birds, FEMALES are ZW heterogametic and males are ZZ!)."
        ],
        "exam_tips": [
            "Pedigree shortcut: If UNAFFECTED parents produce an AFFECTED child, the trait MUST be RECESSIVE! If affected father passes to ALL daughters and NO sons -> X-linked dominant!",
            "Remember 7 pairs of Mendel's pea traits lie on 4 chromosomes (1, 4, 5, 7) — Flower colour violet/white, Pod shape inflated/constricted, Seed colour yellow/green, etc."
        ],
        "flashcards": [
            ("What exact point mutation causes Sickle-Cell Anaemia, and how does it differ from Thalassemia?", "Single base substitution GAG -> GUG at 6th codon of β-globin (Glutamic acid -> Valine) — a QUALITATIVE defect. Thalassemia is a QUANTITATIVE defect (reduced globin synthesis)."),
            ("In Honeybees, why does a male drone have no father and no sons, yet has a grandfather and grandsons?", "Haplodiploidy: male drones (n = 16) develop parthenogenetically from unfertilized eggs and form sperm by mitosis (so all offspring of a drone are diploid female workers/queens!)."),
            ("Compare the karyotypes of Down's, Klinefelter's, and Turner's syndromes.", "Down's: Trisomy 21 (47). Klinefelter's: 47, XXY (sterile male with gynaecomastia). Turner's: 45, XO (sterile female with rudimentary ovaries)."),
            ("How many genotypes and phenotypes are possible for human ABO blood groups?", "3 alleles (IA, IB, i) yield 6 genotypes and 4 phenotypes (A, B, AB, O).")
        ],
        "mcqs": [
            ("In Sickle-cell anaemia, the 6th amino acid of the β-globin chain is substituted from:",
             ["Valine to Glutamic acid", "Glutamic acid to Valine", "Glycine to Alanine", "Proline to Valine"], 1,
             "GAG (Glutamic acid) mutates to GUG (Valine) at position 6 of the β-globin chain.", "Sickle-cell point mutation"),
            ("Female heterogamety (ZZ-ZW type of sex determination) is exhibited by:",
             ["Humans", "Drosophila", "Grasshoppers", "Birds"], 3,
             "In birds, males are homogametic (ZZ) and females are heterogametic (ZW).", "Sex determination types"),
            ("An individual with karyotype 44 + XXY (47 chromosomes) exhibits:",
             ["Down's syndrome", "Turner's syndrome", "Klinefelter's syndrome", "Phenylketonuria"], 2,
             "47, XXY produces Klinefelter's syndrome (tall masculine build with gynaecomastia, sterile).", "Chromosomal aneuploidy")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 5,
        "chapter_name": "Molecular Basis of Inheritance",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo105.pdf",
        "diagram_key": "bio_dna_replication",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "DNA double helix & nucleosome packaging (200 bp), Griffith/Avery/Hershey-Chase proofs, Meselson-Stahl semi-conservative replication, transcription & RNA splicing, Genetic Code (64 codons), translation, Lac Operon, HGP & DNA Fingerprinting (VNTR).",
        "formulas": [
            {"name": "Chargaff's Rule (dsDNA)", "expression": "[A] = [T],  [G] = [C],  (A + G) / (T + C) = 1", "units": "ratio"},
            {"name": "Human DNA Length & Nucleosome", "expression": "6.6×10^9 bp × 0.34 nm ≈ 2.2 m  |  1 Nucleosome = 200 bp + Histone octamer", "units": "length"},
        ],
        "key_points": [
            "Hershey & Chase (1952) proved DNA is genetic material using bacteriophage T2 labeled with radioactive 32P (DNA, entered bacteria!) vs 35S (protein coat, stayed in supernatant!).",
            "DNA Replication (5' -> 3' by DNA Pol III): Leading strand continuous on 3'->5' template; Lagging strand discontinuous Okazaki fragments joined by DNA Ligase.",
            "Eukaryotic RNA Polymerases: RNA Pol I -> rRNAs (28S, 18S, 5.8S); RNA Pol II -> hnRNA (mRNA precursor); RNA Pol III -> tRNA, 5srRNA, snRNAs! Post-transcriptional processing: 5' methyl-G cap, 3' poly-A tail (200–300 A), splicing removes INTRONS.",
            "Genetic Code: 64 codons (61 sense + 3 STOP codons: UAA, UAG, UGA); AUG has dual role (Methionine + Start); Degenerate (Trp UGG & Met AUG have only 1 codon!), Unambiguous, Commaless, Nearly Universal.",
            "Human Genome Project: ~3×10^9 bp haploid, ~30,000 genes, Dystrophin is largest gene (2.4M bases), Chr 1 has most genes (2968), Y has fewest (231), < 2% codes for proteins! DNA Fingerprinting (Alec Jeffreys) uses VNTR mini-satellites!"
        ],
        "common_traps": [
            "Confusing Coding strand (5'->3', SAME sequence as mRNA with T instead of U!) with Template strand (3'->5', complementary to mRNA)!",
            "Thinking RNA Pol I makes mRNA (RNA Pol II makes hnRNA/mRNA; Pol I makes rRNA; Pol III makes tRNA!)."
        ],
        "exam_tips": [
            "Rapid mRNA trick: if Coding strand is 5'-ATGCAT-3', mRNA is INSTANTLY 5'-AUGCAU-3' (just replace T with U!).",
            "In Meselson-Stahl (15N -> 14N E. coli): Gen 1 (20 min) = 100% hybrid; Gen 2 (40 min) = 50% hybrid + 50% light; Gen 3 (60 min) = 25% hybrid + 75% light!"
        ],
        "flashcards": [
            ("Assign the exact RNA products to eukaryotic RNA Polymerase I, II, and III.", "Pol I: rRNAs (28S, 18S, 5.8S). Pol II: hnRNA (precursor of mRNA). Pol III: tRNA, 5srRNA, snRNAs."),
            ("What are the three Stop (nonsense) codons, and which single codon has a dual function?", "Stop codons: UAA, UAG, UGA. Dual-function codon: AUG (Initiator/Start + codes for Methionine)."),
            ("In the Lac Operon, what enzyme does each structural gene (lac z, lac y, lac a) encode?", "lac z = β-galactosidase (splits lactose -> glucose + galactose); lac y = Permease; lac a = Transacetylase."),
            ("If a dsDNA sample contains 20% Cytosine, what is the percentage of Adenine?", "C = G = 20% => C + G = 40% => A + T = 60% => A = 30% (Chargaff's rule).")
        ],
        "mcqs": [
            ("If the sequence of bases in the CODING strand of DNA is 5'-ATGCATGC-3', the transcribed mRNA sequence is:",
             ["5'-AUGCAUGC-3'", "5'-UACGUACG-3'", "3'-AUGCAUGC-5'", "5'-GCAUGCAU-3'"], 0,
             "The mRNA sequence matches the coding strand exactly (with U replacing T) in the same 5'->3' polarity.", "Coding strand = mRNA (T->U)"),
            ("Which eukaryotic enzyme transcribes precursor mRNA (hnRNA)?",
             ["RNA Polymerase I", "RNA Polymerase II", "RNA Polymerase III", "DNA Polymerase III"], 1,
             "RNA Polymerase II transcribes hnRNA, which is capped, tailed, and spliced into mature mRNA.", "Eukaryotic RNA polymerases"),
            ("In Hershey and Chase's experiment, radioactive 32P was detected inside the bacterial cells because:",
             ["Protein contains phosphorus", "DNA contains phosphorus and entered bacteria", "Protein contains sulphur and entered bacteria", "RNA entered bacteria"], 1,
             "DNA has phosphorus (no sulphur) while phage protein coat has sulphur (no phosphorus); only 32P-DNA entered E. coli.", "Hershey-Chase proof")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 6,
        "chapter_name": "Evolution",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo106.pdf",
        "diagram_key": "bio_ecology",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Origin of life (Oparin-Haldane, Stanley Miller 1953), homologous vs analogous organs, adaptive radiation (Darwin's finches & Australian marsupials), natural selection types, Hardy-Weinberg equilibrium (p^2+2pq+q^2=1), and human evolution.",
        "formulas": [
            {"name": "Hardy-Weinberg Equilibrium", "expression": "p + q = 1  and  p^2 + 2pq + q^2 = 1", "units": "freq"},
            {"name": "Human Brain Capacity Trend", "expression": "Homo habilis (650-800 cc) -> H. erectus (900 cc) -> Neanderthal (1400 cc) -> H. sapiens", "units": "cc"},
        ],
        "key_points": [
            "Stanley Miller (1953) simulated primitive reducing atmosphere using CH4, NH3, H2, and H2O vapour at 800°C with electric sparks -> produced AMINO ACIDS!",
            "Homologous organs (DIVERGENT evolution, same ancestry): whale/bat/cheetah/human forelimbs; Bougainvillea thorns & Cucurbita tendrils! Analogous organs (CONVERGENT evolution): insect & bird wings; Octopus & mammal eyes; Flippers of penguins & dolphins; Sweet potato (root) & Potato (stem)!",
            "Five factors disrupting Hardy-Weinberg equilibrium: Gene migration/flow, Genetic drift (Founder effect!), Mutation, Genetic recombination, and Natural selection.",
            "Natural selection graphs: Stabilizing (peak gets higher & narrower), Directional (peak shifts one way), Disruptive (two distinct peaks!).",
            "Hugo de Vries proposed SALTATION (single-step large random mutations — directionless), contrasting Darwin's gradual small directional variations!"
        ],
        "common_traps": [
            "Confusing Sweet potato (modified ROOT) and Potato (modified STEM) as homologous — they are ANALOGOUS (convergent evolution)!",
            "Adding O2 to Stanley Miller's flask gases (primitive atmosphere was strictly REDUCING with ZERO free O2: CH4, NH3, H2, H2O!)."
        ],
        "exam_tips": [
            "Memorize human evolution chronology: Dryopithecus (ape-like) -> Ramapithecus (man-like) -> Australopithecus (hunted with stone weapons, ate fruit) -> Homo habilis (first tool-maker, 650–800 cc, did not eat meat) -> Homo erectus (900 cc, Java, ate meat) -> Neanderthal (1400 cc, hides & buried dead) -> Homo sapiens!",
            "In Hardy-Weinberg problems, ALWAYS find q = sqrt(recessive phenotype frequency q^2) first, then p = 1 - q, then heterozygote carriers = 2pq!"
        ],
        "flashcards": [
            ("What gases and temperature did Stanley Miller use in his 1953 spark-discharge flask?", "CH4, H2, NH3, and water vapour (NO oxygen!) at 800°C -> formed amino acids."),
            ("Classify these pairs as Homologous or Analogous: (a) Bougainvillea thorn & Cucurbita tendril; (b) Sweet potato & Potato.", "(a) Homologous (both modified stems — divergent evolution). (b) Analogous (root vs stem — convergent evolution)."),
            ("In a Hardy-Weinberg population, 16% show a recessive trait (aa). What percentage are heterozygous carriers (Aa)?", "q^2 = 0.16 => q = 0.4 => p = 0.6 => carriers 2pq = 2(0.6)(0.4) = 0.48 = 48%!"),
            ("What is the cranial capacity sequence for Homo habilis, Homo erectus, and Neanderthal man?", "Homo habilis: 650–800 cc; Homo erectus: 900 cc; Neanderthal: 1400 cc.")
        ],
        "mcqs": [
            ("Flippers of Penguins and Dolphins are classic NCERT examples of:",
             ["Homologous organs showing divergent evolution", "Analogous organs showing convergent evolution", "Vestigial organs", "Adaptive radiation"], 1,
             "Birds (penguins) and mammals (dolphins) evolved similar flippers independently for swimming => analogous / convergent.", "Homologous vs Analogous"),
            ("In a population in Hardy-Weinberg equilibrium, the frequency of recessive allele 'a' is 0.3. Frequency of heterozygous individuals (Aa) is:",
             ["0.09", "0.49", "0.42", "0.21"], 2,
             "q = 0.3 => p = 0.7 => 2pq = 2(0.7)(0.3) = 0.42.", "2pq heterozygotes"),
            ("Who proposed that evolution is driven by 'Saltation' (single-step large mutations)?",
             ["Charles Darwin", "Hugo de Vries", "Lamarck", "Alfred Wallace"], 1,
             "Hugo de Vries (working on evening primrose) proposed sudden large directionless mutations called saltation.", "Theories of evolution")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 7,
        "chapter_name": "Human Health and Disease",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo107.pdf",
        "diagram_key": "bio_immunity",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Pathogenic diseases (Typhoid Widal test, Malaria Plasmodium cycle, Amoebiasis, Filariasis, Ringworm), innate & acquired immunity, IgG H2L2 structure, active vs passive immunity, autoimmunity, AIDS (HIV retrovirus, ELISA), Cancer (contact inhibition), and Drugs/Alcohol.",
        "formulas": [
            {"name": "Antibody (Ig) Structure", "expression": "H2L2 (2 Heavy + 2 Light peptide chains linked by disulphide -S-S- bonds)", "units": "protein"},
            {"name": "Primary vs Secondary Lymphoid Organs", "expression": "Primary (Maturation): Bone Marrow & Thymus  |  Secondary (Ag encounter): Spleen, Lymph nodes, Peyer's patches, MALT (50%)", "units": "organs"},
        ],
        "key_points": [
            "Malaria: infective stage for humans is SPOROZOITES (female Anopheles); rupture of RBCs releases HAEMOZOIN toxin causing recurring chills & fever every 3–4 days; Plasmodium falciparum causes fatal malignant malaria!",
            "Active immunity = body makes its OWN antibodies (slow, long-lasting — infection/vaccines); Passive immunity = READY-MADE antibodies given directly (fast — IgA in colostrum, IgG across placenta, anti-tetanus/anti-venom serum!).",
            "Graft rejection is mediated by CELL-MEDIATED IMMUNITY (T-lymphocytes); MALT constitutes ~50% of all lymphoid tissue in the human body!",
            "HIV (Retrovirus with ssRNA + Reverse Transcriptase) enters MACROPHAGES ('HIV factory') and progressively destroys HELPER T-LYMPHOCYTES (T_H); diagnostic test = ELISA!",
            "Drug sources (NCERT): Opioids/Heroin (diacetylmorphine from Papaver somniferum poppy); Cannabinoids (Cannabis sativa flower tops/resin — affects cardiovascular system!); Cocaine/Crack (Erythroxylum coca — blocks DOPAMINE transport!)."
        ],
        "common_traps": [
            "Saying B-lymphocytes mediate organ graft rejection (it is T-lymphocytes / Cell-Mediated Immunity!).",
            "Confusing Typhoid diagnostic test (Widal test, Salmonella typhi) with AIDS test (ELISA)!"
        ],
        "exam_tips": [
            "Virus-infected cells secrete INTERFERONS (Cytokine barrier of Innate Immunity) to protect non-infected neighboring cells!",
            "Normal cells exhibit CONTACT INHIBITION (stop dividing on touching neighbors); cancer cells lose contact inhibition and metastasize!"
        ],
        "flashcards": [
            ("What toxin released upon RBC rupture causes the recurring chills and high fever in Malaria?", "Haemozoin (infective stage entering human blood from female Anopheles mosquito is Sporozoites)."),
            ("Distinguish Active Immunity from Passive Immunity with two NCERT examples each.", "Active (slow, memory): natural infection, vaccines (Hepatitis-B). Passive (instant, ready-made antibodies): Colostrum IgA, Anti-tetanus / snake-venom antitoxin."),
            ("Why are Macrophages called an 'HIV factory', and which immune cell count plummets in AIDS?", "Macrophages continuously replicate viral RNA -> DNA via reverse transcriptase without dying immediately, while HIV destroys Helper T-lymphocytes (T_H)."),
            ("Match Heroin, Cannabinoids, and Cocaine to their botanical plant sources.", "Heroin (smack) = Papaver somniferum (poppy); Cannabinoids = Cannabis sativa; Cocaine = Erythroxylum coca.")
        ],
        "mcqs": [
            ("Which type of immunity is responsible for rejection of a transplanted kidney graft?",
             ["Humoral immunity (B-cells)", "Cell-mediated immunity (T-cells)", "Passive immunity", "Autoimmunity"], 1,
             "T-lymphocytes recognize non-self MHC tissues and mediate graft rejection.", "Cell-mediated immunity"),
            ("Colostrum secreted by a mother during the initial days of lactation provides the newborn with passive immunity rich in:",
             ["IgG", "IgA", "IgE", "IgM"], 1,
             "Yellowish colostrum is abundant in IgA antibodies protecting the infant's gut.", "Antibody classes"),
            ("Heroin (Smack) is chemically diacetylmorphine obtained by acetylation of morphine extracted from:",
             ["Cannabis sativa", "Erythroxylum coca", "Papaver somniferum", "Atropa belladonna"], 2,
             "Morphine is extracted from the latex of the poppy plant Papaver somniferum.", "Drug sources")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 8,
        "chapter_name": "Microbes in Human Welfare",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo108.pdf",
        "diagram_key": "bio_biotech",
        "exam_tags": ["Class 12", "NEET", "IISER"],
        "summary": "Household microbes (LAB, Swiss cheese Propionibacterium), industrial chemicals/enzymes/bioactive molecules (Cyclosporin A, Statins, Streptokinase), Sewage treatment (BOD & flocs), Biogas (Methanobacterium), Biocontrol (Bt, Baculoviruses, Trichoderma), and Biofertilisers.",
        "formulas": [
            {"name": "NCERT Bioactive Molecules Trio", "expression": "Streptokinase (Streptococcus, clot buster) | Cyclosporin A (Trichoderma, immunosuppressant) | Statins (Monascus purpureus, lowers cholesterol)", "units": "drugs"},
            {"name": "Organic Acid Producers", "expression": "Aspergillus niger (Citric) | Acetobacter aceti (Acetic) | Clostridium butylicum (Butyric) | Lactobacillus (Lactic)", "units": "acids"},
        ],
        "key_points": [
            "Swiss cheese large holes = CO2 produced by bacterium Propionibacterium sharmanii; Roquefort cheese is ripened by a specific FUNGUS!",
            "Statins (from yeast Monascus purpureus) act by COMPETITIVELY INHIBITING the enzyme responsible for cholesterol synthesis!",
            "Sewage treatment: Primary = physical filtration/sedimentation (primary sludge); Secondary = biological AEROBIC flocs (bacteria + fungal filaments) sharply REDUCE BOD (Biochemical Oxygen Demand); Anaerobic sludge digesters produce Biogas (CH4, H2S, CO2)!",
            "Biocontrol: Bacillus thuringiensis (Bt kills butterfly caterpillars), Trichoderma (free-living root fungus), Baculoviruses / Nucleopolyhedrovirus (species-specific narrow-spectrum insecticides safe for non-target insects/mammals/plants — ideal for IPM!).",
            "Biofertilisers: Rhizobium (symbiotic legumes), Azospirillum & Azotobacter (free-living N2 fixers), Glomus Mycorrhiza (absorbs PHOSPHORUS from soil!), Cyanobacteria Anabaena/Nostoc/Oscillatoria (paddy fields!)."
        ],
        "common_traps": [
            "Thinking higher BOD means cleaner water (HIGHER BOD = MORE organic pollution; aerobic secondary treatment REDUCES BOD!).",
            "Swapping Aspergillus niger (Citric acid — fungus!) and Clostridium butylicum (Butyric acid — bacterium!)."
        ],
        "exam_tips": [
            "This chapter is a 100% pure NCERT match-the-following goldmine in NEET — master the 4 organic acids, 3 bioactive molecules, and 3 biocontrol agents!",
            "Lipases remove oily stains in laundry detergents; Pectinases & Proteases clarify bottled fruit juices!"
        ],
        "flashcards": [
            ("Match Streptokinase, Cyclosporin A, and Statins to their exact microbial sources and medical roles.", "Streptokinase (Streptococcus) = Clot buster; Cyclosporin A (Trichoderma polysporum) = Immunosuppressant in transplants; Statins (Monascus purpureus) = Blood-cholesterol lowering agent."),
            ("What are 'flocs' in secondary sewage treatment and what do they do to BOD?", "Mesh-like masses of aerobic bacteria associated with fungal filaments that consume organic matter and drastically REDUCE BOD."),
            ("Why are Nucleopolyhedroviruses (Baculoviruses) ideal for Integrated Pest Management (IPM)?", "They are species-specific, narrow-spectrum insecticidal pathogens with ZERO negative impacts on plants, mammals, birds, fish, or non-target beneficial insects."),
            ("Which fungal genus forms Mycorrhiza with plant roots and what key nutrient does it absorb?", "Glomus; it absorbs PHOSPHORUS from soil and also confers resistance to root-borne pathogens and salinity/drought.")
        ],
        "mcqs": [
            ("Statins used as blood-cholesterol lowering agents are commercially produced by the yeast:",
             ["Saccharomyces cerevisiae", "Monascus purpureus", "Trichoderma polysporum", "Aspergillus niger"], 1,
             "Monascus purpureus produces statins that competitively inhibit cholesterol-synthesizing enzymes.", "Bioactive molecules"),
            ("The large holes in Swiss cheese are produced by large amounts of CO2 released by:",
             ["Lactobacillus", "Propionibacterium sharmanii", "Penicillium roqueforti", "Saccharomyces cerevisiae"], 1,
             "Bacterium Propionibacterium sharmanii produces CO2 bubbles during Swiss cheese fermentation.", "Household microbes"),
            ("During secondary sewage treatment, a significant DECREASE in BOD (Biochemical Oxygen Demand) indicates:",
             ["Higher organic pollution", "Lower organic pollution / cleaner effluent", "Absence of oxygen", "Death of aerobic flocs"], 1,
             "BOD measures dissolved O2 needed to oxidize organic matter; lower BOD means much lower polluting potential.", "BOD interpretation")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 9,
        "chapter_name": "Biotechnology: Principles and Processes",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo109.pdf",
        "diagram_key": "bio_biotech",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Restriction endonucleases (EcoRI palindrome, sticky ends), agarose gel electrophoresis (EtBr + UV), cloning vector pBR322 (ori, ampR, tetR, rop, insertional inactivation), competent hosts, PCR (Taq polymerase), and stirred-tank bioreactors.",
        "formulas": [
            {"name": "EcoRI Palindromic Recognition Site", "expression": "5' - G | A A T T C - 3'  /  3' - C T T A A | G - 5'  (cuts between G and A -> sticky ends)", "units": "DNA"},
            {"name": "PCR Exponential Amplification", "expression": "Copies = N_0 × 2^n  (30 cycles -> ~10^9 copies via thermostable Taq Polymerase)", "units": "PCR"},
        ],
        "key_points": [
            "First restriction endonuclease discovered was Hind II (always cuts a specific 6-bp sequence); EcoRI (Escherichia coli RY13) cuts 5'-G|AATTC-3' generating sticky overhangs!",
            "Agarose gel electrophoresis (seaweed extract): negatively charged DNA migrates toward the ANODE (+), SMALLEST fragments travel FARTHEST; stained with Ethidium Bromide (EtBr) -> bright ORANGE bands under UV -> cut out via ELUTION!",
            "pBR322 vector: BamHI & SalI lie inside tetR; PstI & PvuI inside ampR; rop codes for proteins involved in plasmid replication; insertional inactivation of β-galactosidase yields WHITE recombinant colonies vs BLUE non-recombinants!",
            "DNA isolation enzymes: Lysozyme (bacteria), Cellulase (plants), Chitinase (fungi), Protease & RNase; finally precipitated as fine threads by CHILLED ETHANOL (spooling)!",
            "Competent host methods: Ca2+ + heat shock (42°C) for bacteria; Micro-injection for animal cells; Biolistics/Gene gun (gold/tungsten microparticles) for PLANT cells; Disarmed Ti plasmid (Agrobacterium) for dicots!"
        ],
        "common_traps": [
            "Thinking larger DNA fragments move farther in agarose gel (SMALLER fragments move faster & farther toward the positive ANODE!).",
            "Reversing PCR temperature order (1. Denaturation ~94°C -> 2. Annealing ~50–60°C -> 3. Extension ~72°C with Taq Polymerase from Thermus aquaticus!)."
        ],
        "exam_tips": [
            "Memorize pBR322 restriction map (BamHI/SalI in tetR; PstI/PvuI in ampR; EcoRI/ClaI/HindIII outside both; PvuII in rop) — tested EVERY SINGLE YEAR in NEET!",
            "Simple stirred-tank bioreactor has curved base (mixing), agitator, oxygen delivery, foam control, pH/temp control, and sampling ports."
        ],
        "flashcards": [
            ("What is the exact palindromic recognition and cut site of EcoRI?", "5'-G|AATTC-3' (cuts between G and A on both strands, creating overhanging sticky ends)."),
            ("How are DNA fragments separated and visualized in Gel Electrophoresis?", "Negatively charged DNA moves toward the ANODE (+) in agarose gel (smaller moves farther); stained with Ethidium Bromide, emitting bright ORANGE bands under UV light."),
            ("What chemical precipitates purified DNA out of solution as visible fine threads?", "Chilled Ethanol (collected by spooling)."),
            ("In blue-white screening (insertional inactivation of β-galactosidase), which colour indicates RECOMBINANT colonies?", "WHITE (colourless) colonies, because foreign DNA insertion inactivated the lacZ β-galactosidase gene.")
        ],
        "mcqs": [
            ("During agarose gel electrophoresis, DNA fragments move toward the anode and are visualized under UV light after staining with Ethidium Bromide as:",
             ["Bright blue bands", "Bright orange bands", "Dark green bands", "Yellow bands"], 1,
             "Ethidium bromide intercalates in DNA and fluoresces bright orange under UV exposure.", "Gel electrophoresis visualization"),
            ("In the plasmid vector pBR322, inserting a foreign gene at the BamHI site causes insertional inactivation of:",
             ["Ampicillin resistance (ampR)", "Tetracycline resistance (tetR)", "Origin of replication (ori)", "rop gene"], 1,
             "BamHI and SalI restriction sites lie inside the tetR gene of pBR322.", "pBR322 cloning map"),
            ("Which enzyme obtained from Thermus aquaticus remains active during the high-temperature denaturation step of PCR?",
             ["DNA Ligase", "EcoRI", "Taq DNA Polymerase", "Reverse Transcriptase"], 2,
             "Thermostable Taq DNA polymerase survives 94°C denaturation and extends primers at 72°C.", "PCR Taq polymerase")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 10,
        "chapter_name": "Biotechnology and its Applications",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo110.pdf",
        "diagram_key": "bio_biotech",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Bt Cotton (cryIAc/cryIIAb vs cryIAb), RNA interference (RNAi against Meloidegyne incognita), Humulin recombinant insulin (Eli Lilly 1983, C-peptide), ADA Gene Therapy (1990), molecular diagnostics (PCR/ELISA), transgenic Rosie cow, and GEAC / Biopiracy.",
        "formulas": [
            {"name": "Bt Cry Gene Specificity (NCERT)", "expression": "cryIAc & cryIIAb -> Cotton Bollworms  |  cryIAb -> Corn Borer", "units": "genes"},
            {"name": "Recombinant Insulin (Eli Lilly, 1983)", "expression": "Chains A + B expressed separately in E. coli -> linked by Disulphide bonds (NO C-peptide!)", "units": "protein"},
        ],
        "key_points": [
            "Bt protoxin (Bacillus thuringiensis) is an INACTIVE crystal in the bacterium; it dissolves and activates ONLY in the ALKALINE pH of the insect midgut -> creates pores -> cell lysis & insect death!",
            "RNA interference (RNAi) protects tobacco roots from nematode Meloidegyne incognita: Agrobacterium vector introduces sense + antisense RNA -> forms dsRNA -> silences specific nematode mRNA!",
            "Human pro-insulin contains A, B, and C-peptide chains; C-peptide is REMOVED during maturation (absent in mature insulin). Eli Lilly (1983) synthesized A and B separately in E. coli and linked them via disulphide bridges.",
            "First clinical Gene Therapy (1990) treated a 4-year-old girl with ADA (Adenosine Deaminase) deficiency — permanent cure requires introducing ADA cDNA at an EARLY EMBRYONIC stage!",
            "Transgenic cow 'Rosie' (1997) produced human protein-enriched milk (2.4 g/L) containing human α-lactalbumin; α-1-antitrypsin treats Emphysema; 95% of all transgenic animals are MICE; GEAC = Genetic Engineering Approval Committee!"
        ],
        "common_traps": [
            "Swapping cryIAc/cryIIAb (Cotton bollworm!) with cryIAb (Corn borer!)!",
            "Thinking mature insulin still contains the C-peptide (C-peptide is REMOVED during maturation!)."
        ],
        "exam_tips": [
            "Memorize Golden Rice (enriched with Vitamin A / β-carotene), Rosie cow (human α-lactalbumin, 2.4 g/L), and α-1-antitrypsin (Emphysema) — staple NEET 1-liners!",
            "Autoradiography using a radioactive ssDNA/ssRNA probe fails to show a mutated gene on photographic film because the probe cannot hybridize to the mutated complement!"
        ],
        "flashcards": [
            ("Why does the Bt toxin NOT kill the Bacillus thuringiensis bacterium itself?", "It exists as an inactive protoxin crystal inside the bacterium and converts to active toxin ONLY in the alkaline pH of the insect gut."),
            ("Match cryIAc, cryIIAb, and cryIAb to their target insect pests.", "cryIAc and cryIIAb control Cotton Bollworms; cryIAb controls Corn Borer."),
            ("What human protein did transgenic cow 'Rosie' (1997) produce in her milk, and at what concentration?", "Human alpha-lactalbumin at 2.4 grams per litre (nutritionally more balanced for human babies than natural cow milk)."),
            ("How does RNA interference (RNAi) protect transgenic tobacco against nematode Meloidegyne incognita?", "Sense and antisense RNA expressed via Agrobacterium form dsRNA that triggers complementary silencing of essential nematode mRNAs.")
        ],
        "mcqs": [
            ("Which Bt toxin genes specifically control cotton bollworms?",
             ["cryIAb only", "cryIAc and cryIIAb", "cryIAb and cryIIAb", "cryIAc only"], 1,
             "cryIAc and cryIIAb target cotton bollworms, whereas cryIAb targets corn borer.", "Bt Cry gene targets"),
            ("The first clinical gene therapy in 1990 was administered to a 4-year-old girl suffering from deficiency of:",
             ["Insulin", "Alpha-1-antitrypsin", "Adenosine deaminase (ADA)", "Tyrosinase"], 2,
             "ADA deficiency impairs immune lymphocyte function and was the landmark 1990 gene therapy case.", "ADA gene therapy"),
            ("Mature functional human insulin consists of:",
             ["A, B, and C chains", "A and B chains linked by disulphide bridges (no C-peptide)", "A and C chains only", "Single continuous pro-insulin chain"], 1,
             "The C-peptide is removed during maturation, leaving A and B polypeptides joined by disulphide bonds.", "Insulin maturation")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 11,
        "chapter_name": "Organisms and Populations",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo111.pdf",
        "diagram_key": "bio_ecology",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Age pyramids (expanding/stable/declining), population density dynamics (B, D, I, E), Exponential (J-shaped) vs Verhulst-Pearl Logistic (S-shaped) growth, and Population Interactions (+/+, +/-, -/-, +/0, -/0).",
        "formulas": [
            {"name": "Population Density Change", "expression": "N_(t+1) = N_t + [(B + I) - (D + E)]", "units": "count"},
            {"name": "Exponential vs Verhulst-Pearl Logistic", "expression": "dN/dt = r N  (J-curve)  |  dN/dt = r N [(K - N)/K]  (S-curve)", "units": "rate"},
            {"name": "Population Interactions Signs", "expression": "Mutualism (+,+) | Competition (-,-) | Predation/Parasitism (+,-) | Commensalism (+,0) | Amensalism (-,0)", "units": "signs"},
        ],
        "key_points": [
            "Gause's Competitive Exclusion Principle: two closely related species competing for the SAME limiting resources cannot coexist indefinitely (Abingdon tortoise vs goats in Galapagos); MacArthur's 5 Warbler species avoided exclusion via RESOURCE PARTITIONING!",
            "Brood parasitism: Cuckoo (Koel) lays eggs in Crow's nest (eggs evolved to resemble host eggs!).",
            "Commensalism (+, 0) NCERT examples: Orchid epiphyte on mango branch, Barnacles on back of whale, Cattle egret + grazing cattle, Sea anemone + Clown fish!",
            "Mutualism (+, +) NCERT examples: Lichens, Mycorrhizae, Fig tree + Wasp (co-evolution!), Mediterranean Orchid Ophrys + Bumblebee (SEXUAL DECEIT — petal mimics female bee!).",
            "Amensalism (-, 0): Penicillium fungus kills surrounding bacteria without gaining/losing; Connell's elegant field experiment showed superior barnacle Balanus excluded Chathamalus from rocky Scottish coast!"
        ],
        "common_traps": [
            "Confusing Commensalism (+, 0) with Amensalism (-, 0) — remember Penicillium vs bacteria is Amensalism (-, 0)!",
            "Forgetting that Predators MAINTAIN species diversity (removing starfish Pisaster caused > 10 invertebrate species to go extinct in 1 year due to interspecific competition!)."
        ],
        "exam_tips": [
            "Memorize EVERY single NCERT population interaction example — Ophrys sexual deceit, Cuckoo brood parasitism, Pisaster keystone predator, and MacArthur's warblers are guaranteed NEET questions!",
            "Calotropis produces toxic cardiac glycosides (chemical defense against grazing cattle/goats); Monarch butterfly acquires distasteful chemical as a caterpillar from poisonous weed!"
        ],
        "flashcards": [
            ("List all four NCERT examples of Commensalism (+, 0).", "1) Orchid growing on mango branch, 2) Barnacles on whale's back, 3) Cattle egret and grazing cattle, 4) Sea anemone and Clown fish."),
            ("How does Mediterranean Orchid Ophrys achieve pollination?", "Sexual deceit (Mutualism/co-evolution): one flower petal mimics the size, colour, and markings of a female bee, enticing male bees to pseudocopulate."),
            ("What ecological concept did Robert MacArthur's study of five closely related Warbler species demonstrate?", "Resource partitioning (different foraging times and patterns on the same tree allow coexistence despite competition)."),
            ("In the Verhulst-Pearl logistic equation dN/dt = rN((K-N)/K), what does K represent and when is growth rate fastest?", "K = Carrying capacity (maximum sustainable population). Growth rate dN/dt is maximum when N = K/2.")
        ],
        "mcqs": [
            ("The interaction between an Orchid growing as an epiphyte on a Mango branch, or a Clown fish living among Sea anemone tentacles, is:",
             ["Mutualism (+, +)", "Commensalism (+, 0)", "Amensalism (-, 0)", "Parasitism (+, -)"], 1,
             "One species benefits while the host/partner is neither harmed nor benefited (+, 0).", "Population interactions"),
            ("In the Verhulst-Pearl logistic growth equation dN/dt = rN[(K - N)/K], K stands for:",
             ["Intrinsic rate of natural increase", "Carrying capacity of the habitat", "Initial population size", "Mortality rate"], 1,
             "K represents the nature's carrying capacity limit for that species in a given habitat.", "Logistic growth"),
            ("Which interaction sign pair represents Amensalism?",
             ["(+, +)", "(+, 0)", "(-, 0)", "(-, -)"], 2,
             "In amensalism, one species is harmed (-) while the other remains completely unaffected (0).", "Amensalism definition")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 12,
        "chapter_name": "Ecosystem",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo112.pdf",
        "diagram_key": "bio_ecology",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Ecosystem stratification, Productivity (GPP - R = NPP), Decomposition five steps (Fragmentation, Leaching, Catabolism, Humification, Mineralisation), Energy flow (PAR, Lindeman 10% Law), and Ecological Pyramids.",
        "formulas": [
            {"name": "Net Primary Productivity (NPP)", "expression": "NPP = GPP - R  (Available biomass for heterotrophs)", "units": "g/m^2/yr"},
            {"name": "PAR Capture Efficiency", "expression": "PAR < 50% of incident solar radiation; plants capture only 2% - 10% of PAR!", "units": "%"},
            {"name": "Global Annual Biosphere NPP", "expression": "170 billion tons dry weight (Oceans 70% area -> only 55 billion tons!)", "units": "tons"},
        ],
        "key_points": [
            "Decomposition 5 steps: Fragmentation (detritivores like earthworm), Leaching (water-soluble nutrients seep into soil), Catabolism (bacterial/fungal enzymes), Humification (dark amorphous COLLOIDAL HUMUS resistant to microbes), Mineralisation (inorganic nutrient release) — all happen SIMULTANEOUSLY!",
            "Decomposition is FASTER in warm, moist, aerobic soils with nitrogen/sugar-rich detritus; SLOWER when detritus is rich in LIGNIN & CHITIN or in cold/anaerobic conditions!",
            "Lindeman's 10% Law: only ~10% of energy transfers to each successive trophic level; hence the PYRAMID OF ENERGY IS ALWAYS UPRIGHT (NEVER inverted!).",
            "Pyramid of BIOMASS in the SEA (aquatic) is generally INVERTED because small standing crop of rapidly reproducing phytoplankton supports a larger standing crop of zooplankton/fishes!",
            "Standing Crop = living biomass per unit area at a given time; Standing State = amount of inorganic nutrients (C, N, P, Ca) in soil at a given time!"
        ],
        "common_traps": [
            "Confusing Standing CROP (living biomass) with Standing STATE (inorganic soil nutrients)!",
            "Thinking oceans produce > 50% of Earth's NPP because they cover 70% of Earth (Oceans contribute only 55 out of 170 billion tons = ~32%!)."
        ],
        "exam_tips": [
            "In a terrestrial ecosystem, a much larger fraction of energy flows through the Detritus Food Chain (DFC) than the Grazing Food Chain (GFC); in aquatic ecosystems, GFC is the major conduit!",
            "Note that Ecological Pyramids do NOT accommodate saprophytes (decomposers) or food webs!"
        ],
        "flashcards": [
            ("Which ecological pyramid is ALWAYS upright in every ecosystem without exception?", "Pyramid of Energy (energy always dissipates as heat at every trophic step per Lindeman's 10% law)."),
            ("Why is the Pyramid of Biomass in the sea generally INVERTED?", "The standing biomass of fishes/zooplankton far exceeds that of phytoplankton at any instant, even though phytoplankton reproduce rapidly."),
            ("Distinguish Standing Crop from Standing State.", "Standing Crop = mass of living material (biomass) at a trophic level at a given time. Standing State = amount of inorganic nutrients present in soil at a given time."),
            ("What two chemical constituents in detritus significantly SLOW DOWN the rate of decomposition?", "Lignin and Chitin (whereas nitrogen and water-soluble sugars accelerate decomposition).")
        ],
        "mcqs": [
            ("The equation linking Gross Primary Productivity (GPP), Respiration losses (R), and Net Primary Productivity (NPP) is:",
             ["GPP = NPP - R", "NPP = GPP - R", "NPP = GPP + R", "R = NPP + GPP"], 1,
             "NPP is the available biomass left after plant respiratory losses: NPP = GPP - R.", "NPP = GPP - R"),
            ("Which ecological pyramid is ALWAYS upright and can NEVER be inverted?",
             ["Pyramid of number", "Pyramid of biomass", "Pyramid of energy", "Pyramid of standing crop"], 2,
             "Due to ~90% heat loss at each trophic transfer, energy strictly decreases upward.", "Lindeman 10% law"),
            ("Plants capture approximately what percentage of Photosynthetically Active Radiation (PAR) to sustain the entire living world?",
             ["50%", "25–30%", "2–10%", "80%"], 2,
             "Incident solar radiation is <50% PAR, and plants capture only 2–10% of PAR (1–5% of total solar radiation).", "PAR capture efficiency")
        ]
    },
    {
        "subject": "Biology", "class_level": "12", "chapter_number": 13,
        "chapter_name": "Biodiversity and Conservation",
        "pdf_url": "https://ncert.nic.in/textbook/pdf/lebo113.pdf",
        "diagram_key": "bio_ecology",
        "exam_tags": ["Class 12", "NEET", "IISER", "NEST"],
        "summary": "Genetic/species/ecological diversity, Robert May's 7M estimate, latitudinal gradients, Alexander von Humboldt Species-Area curve (log S = log C + Z log A), Rivet Popper hypothesis, 'The Evil Quartet', and In-situ vs Ex-situ conservation.",
        "formulas": [
            {"name": "Species-Area Relationship (Humboldt)", "expression": "S = C A^Z  =>  log S = log C + Z log A", "units": "ecology"},
            {"name": "Slope Z Values (NCERT)", "expression": "Small regions: Z = 0.1 - 0.2 | Continents: Z = 0.6 - 1.2 | Frugivorous birds/mammals: Z = 1.15", "units": "slope"},
        ],
        "key_points": [
            "Robert May's conservative global species estimate = ~7 million; Insects make up > 70% of all animals; India has 2.4% of world land area YET 8.1% of global species diversity (1 of 12 mega-diversity nations)!",
            "David Tilman's long-term plot experiments showed plots with MORE species showed LESS year-to-year biomass variation (higher stability & productivity); Paul Ehrlich's 'Rivet Popper Hypothesis' compared species to airplane rivets (wing rivets = keystone species!).",
            "'The Evil Quartet' of biodiversity loss: (1) Habitat loss & fragmentation (MOST IMPORTANT — Amazon rainforest = 'Lungs of the Planet'!), (2) Over-exploitation (Steller's sea cow, Passenger pigeon), (3) Alien species invasions (Nile perch in Lake Victoria wiped 200 cichlid fishes; Carrot grass/Parthenium, Lantana, Water hyacinth/Eichhornia, African catfish Clarias gariepinus!), (4) Co-extinctions!",
            "In-situ conservation (on-site): 34 Biodiversity Hotspots (< 2% Earth land; India's 3 = Western Ghats & Sri Lanka, Indo-Burma, Himalaya!), National Parks, Wildlife Sanctuaries, Biosphere Reserves, Sacred Groves (Khasi & Jaintia hills Meghalaya, Aravalli, Western Ghats, Sarguja/Chanda/Bastar MP!).",
            "Ex-situ conservation (off-site): Zoological parks, Botanical gardens, Wildlife Safari Parks (CAREFUL — Wildlife Safari Park is EX-SITU, Wildlife Sanctuary is IN-SITU!), Seed banks, Cryopreservation (-196°C liquid N2)! Earth Summit = Rio de Janeiro (1992); World Summit = Johannesburg (2002)."
        ],
        "common_traps": [
            "Putting 'Wildlife Safari Parks' in In-situ conservation (NCERT explicitly classifies Wildlife Safari Parks as EX-SITU, whereas Wildlife Sanctuaries are IN-SITU!).",
            "Forgetting Z = 0.6–1.2 for large continents vs Z = 0.1–0.2 for smaller regions!"
        ],
        "exam_tips": [
            "Memorize India's 3 biodiversity hotspots (Western Ghats & Sri Lanka, Indo-Burma, Himalaya), Evil Quartet examples (Nile perch, Clarias gariepinus), and Rio 1992 vs Johannesburg 2002!",
            "Rauwolfia vomitoria growing in Himalayan ranges shows GENETIC diversity in potency/concentration of active chemical RESERPINE!"
        ],
        "flashcards": [
            ("Classify Wildlife Sanctuaries, Sacred Groves, Wildlife Safari Parks, and Cryopreservation into In-situ vs Ex-situ.", "In-situ: Wildlife Sanctuaries, Sacred Groves, Biodiversity Hotspots. Ex-situ: Wildlife Safari Parks, Cryopreservation (-196°C), Botanical Gardens."),
            ("What are the slope Z ranges in Humboldt's Species-Area equation log S = log C + Z log A?", "Small taxonomic regions: 0.1–0.2. Entire continents: 0.6–1.2. Tropical frugivorous birds & mammals: 1.15."),
            ("Name the four causes in 'The Evil Quartet' of biodiversity loss, and which one is the single most important driver.", "1) Habitat loss & fragmentation (MOST IMPORTANT), 2) Over-exploitation, 3) Alien species invasions, 4) Co-extinctions."),
            ("Which three global Biodiversity Hotspots cover parts of India?", "Western Ghats & Sri Lanka, Indo-Burma, and Himalaya (out of 34 global hotspots covering < 2% of Earth's land).")
        ],
        "mcqs": [
            ("Which of the following is an EX-SITU method of biodiversity conservation according to NCERT?",
             ["National Park", "Biosphere Reserve", "Sacred Grove", "Wildlife Safari Park"], 3,
             "Wildlife Safari Parks, botanical gardens, zoos, and seed banks are ex-situ; sanctuaries/parks/sacred groves are in-situ.", "In-situ vs Ex-situ"),
            ("In Alexander von Humboldt's species-area relationship (log S = log C + Z log A), the regression slope Z for entire continents lies in the range:",
             ["0.1 to 0.2", "0.6 to 1.2", "2.0 to 3.5", "0.01 to 0.05"], 1,
             "On very large continental scales, the slope becomes much steeper: Z = 0.6 to 1.2.", "Species-area Z slope"),
            ("The introduction of Nile Perch into Lake Victoria (East Africa) led to the extinction of over 200 species of native cichlid fish. This is an example of:",
             ["Co-extinction", "Over-exploitation", "Alien species invasion", "Habitat fragmentation"], 2,
             "Predatory alien Nile perch devastated endemic Lake Victoria cichlids.", "Evil Quartet examples")
        ]
    },
    # ===================== BIOLOGY ENTRANCE / BSc-MSc DUAL (3 Bridge Chapters) =====================
    {
        "subject": "Biology", "class_level": "Entrance", "chapter_number": 14,
        "chapter_name": "Quantitative Genetics, Pedigree Probability & Biostatistics (IISER / NEST)",
        "pdf_url": "https://iiseradmission.in/iat",
        "diagram_key": "bio_mendel",
        "exam_tags": ["NEET", "IISER", "NEST", "BSc-MSc Dual"],
        "summary": "Multi-hybrid probability algebra, Chi-square goodness-of-fit test, three-point linkage mapping (cM), epistatic ratios (9:3:4, 9:7, 12:3:1), and Hardy-Weinberg X-linked calculations.",
        "formulas": [
            {"name": "Recombination Map Distance", "expression": "1% Recombination = 1 centiMorgan (cM) = 1 Map Unit", "units": "cM"},
            {"name": "X-Linked Recessive Frequency", "expression": "Affected Males = q  |  Affected Females = q^2  (much rarer!)", "units": "freq"},
            {"name": "Chi-Square Statistic", "expression": "χ^2 = Σ [ (O - E)^2 / E ]", "units": "stat"},
        ],
        "key_points": [
            "For multi-gene independent crosses like AaBbCc × AaBbCc, NEVER draw a 64-box Punnett square — multiply individual single-gene probabilities (e.g., P(aaBbCc) = (1/4)(1/2)(1/2) = 1/16)!",
            "Epistasis modifications of 9:3:3:1: Complementary genes = 9:7, Recessive epistasis = 9:3:4, Dominant epistasis = 12:3:1, Duplicate genes = 15:1.",
            "In X-linked recessive traits (colour blindness, haemophilia) at Hardy-Weinberg equilibrium: if 8% of MALES are affected (q = 0.08), ONLY q^2 = 0.64% of FEMALES are affected, while 2pq = 14.7% of females are carriers!",
            "In three-point test crosses, the double-crossover classes are ALWAYS the two RAREST phenotypic classes and immediately reveal the middle gene!"
        ],
        "common_traps": [
            "Applying q^2 to males for an X-linked recessive disorder (males are HEMIZYGOUS XY -> affected male frequency equals q directly, NOT q^2!).",
            "Assuming two linked genes can ever have recombination frequency > 50% (max recombination frequency between any two loci is strictly 50%!)."
        ],
        "exam_tips": [
            "IISER IAT & NEST love quantitative pedigree + multi-gene probability problems — always apply the product rule per locus!",
            "Remember if parental types are 80% and recombinants are 20%, map distance = 20 cM (gametes: 40% P1, 40% P2, 10% R1, 10% R2)."
        ],
        "flashcards": [
            ("In an AaBbCc × AaBbcc cross, what fraction of offspring will have genotype AABbcc?", "Multiply per locus: P(AA)=1/4 × P(Bb)=1/2 × P(cc)=1/2 = 1/16."),
            ("If an X-linked recessive trait affects 10% of men in a population, what percentage of women are affected?", "Men = q = 0.10 => Affected women = q^2 = (0.10)^2 = 0.01 = 1%!"),
            ("What is the maximum possible recombination frequency between two genes on the same chromosome?", "50% (equivalent to independent assortment, even if genes are > 50 cM apart due to multiple crossovers)."),
            ("What phenotypic F2 ratio identifies Complementary Gene Interaction vs Duplicate Gene Interaction?", "Complementary genes: 9 : 7. Duplicate genes: 15 : 1.")
        ],
        "mcqs": [
            ("In a population in Hardy-Weinberg equilibrium, 5% of males suffer from X-linked red-green colour blindness. The expected percentage of affected females is:",
             ["5%", "2.5%", "0.25%", "9.5%"], 2,
             "For X-linked recessive traits, affected males = q = 0.05 => affected females = q^2 = 0.0025 = 0.25%.", "X-linked Hardy-Weinberg"),
            ("From a cross AaBbCc × AaBbCc (independent assortment), the probability of getting an offspring with genotype AaBBcc is:",
             ["1/32", "1/16", "1/64", "1/8"], 0,
             "P(Aa) × P(BB) × P(cc) = (1/2) × (1/4) × (1/4) = 1/32.", "Product rule per locus"),
            ("In a test cross of AaBb × aabb, 420 AB, 420 ab, 80 Ab, and 80 aB offspring are obtained. Map distance between A and B is:",
             ["8 cM", "16 cM", "42 cM", "20 cM"], 1,
             "Recombinants = (80 + 80) / 1000 = 16% => 16 cM.", "RF = Recombinants / Total × 100")
        ]
    },
    {
        "subject": "Biology", "class_level": "Entrance", "chapter_number": 15,
        "chapter_name": "Molecular Techniques, Immunology & Biochemistry (IISER / NEST / BSc-MSc Dual)",
        "pdf_url": "https://www.nestexam.in/docs/27/NEST2027_Syllabus.pdf",
        "diagram_key": "bio_central_dogma",
        "exam_tags": ["IISER", "NEST", "BSc-MSc Dual", "NEET"],
        "summary": "Southern/Northern/Western blotting, Sanger sequencing, CRISPR-Cas9 concept, Michaelis-Menten / Lineweaver-Burk kinetics, MHC I & II antigen presentation, and monoclonal antibodies.",
        "formulas": [
            {"name": "Blotting Assays (SNoW DRoP)", "expression": "Southern -> DNA  |  Northern -> RNA  |  Western -> Protein", "units": "assays"},
            {"name": "Michaelis-Menten Equation", "expression": "v = (V_max [S]) / (K_m + [S])", "units": "kinetics"},
        ],
        "key_points": [
            "Mnemonic 'SNoW DRoP': Southern blot detects DNA, Northern blot detects RNA, Western blot detects Proteins (via labeled antibodies)!",
            "MHC Class I is present on ALL nucleated body cells and presents endogenous antigens to Cytotoxic CD8+ T-cells; MHC Class II is restricted to Antigen-Presenting Cells (macrophages, dendritic cells, B-cells) and activates Helper CD4+ T-cells!",
            "Non-competitive enzyme inhibitors bind at an allosteric site -> V_max DECREASES while K_m stays UNCHANGED (opposite of competitive inhibitors where K_m increases & V_max stays unchanged!).",
            "CRISPR-Cas9 uses a programmable guide RNA (gRNA) to direct the Cas9 endonuclease to introduce precise double-stranded DNA breaks adjacent to a PAM sequence."
        ],
        "common_traps": [
            "Confusing Northern blot (RNA) with Western blot (Protein)!",
            "Mixing up CD4+ Helper T-cells (bind MHC II: 4 × 2 = 8) and CD8+ Cytotoxic T-cells (bind MHC I: 8 × 1 = 8) — Rule of 8!"
        ],
        "exam_tips": [
            "Remember the 'Rule of 8' in immunology: CD4 × MHC-II = 8; CD8 × MHC-I = 8! Never mix them up in IISER/NEST/BSc exams!",
            "On a Lineweaver-Burk double-reciprocal plot (1/v vs 1/[S]): y-intercept = 1/V_max, x-intercept = -1/K_m, slope = K_m/V_max."
        ],
        "flashcards": [
            ("Use the SNoW DRoP mnemonic to match Southern, Northern, and Western blots to their target macromolecules.", "Southern -> DNA; Northern -> RNA; Western -> Protein."),
            ("Apply the Immunology 'Rule of 8' to match CD4+ and CD8+ T-cells to MHC classes.", "CD4+ Helper T-cells recognize MHC Class II (4×2=8); CD8+ Cytotoxic T-cells recognize MHC Class I (8×1=8)."),
            ("How do Competitive vs Non-Competitive inhibitors alter K_m and V_max?", "Competitive: K_m increases, V_max unchanged. Non-competitive: K_m unchanged, V_max decreases."),
            ("In Sanger dideoxy DNA sequencing, why does incorporation of a ddNTP terminate chain elongation?", "ddNTP lacks the 3'-OH group required to form the next phosphodiester bond.")
        ],
        "mcqs": [
            ("Which laboratory technique detects a specific protein in a tissue homogenate using antibody-antigen binding?",
             ["Southern blotting", "Northern blotting", "Western blotting", "PCR"], 2,
             "Western blotting separates proteins by SDS-PAGE and probes them with specific antibodies.", "SNoW DRoP blotting"),
            ("CD8+ Cytotoxic T-lymphocytes recognize foreign viral peptides presented specifically on:",
             ["MHC Class I molecules", "MHC Class II molecules", "Free circulating IgM", "Complement C3b"], 0,
             "Rule of 8: CD8+ T-cells bind endogenous peptides presented on MHC Class I (present on all nucleated cells).", "Rule of 8 (MHC)"),
            ("In pure non-competitive enzyme inhibition, how are K_m and V_max affected?",
             ["K_m increases, V_max unchanged", "K_m unchanged, V_max decreases", "Both K_m and V_max increase", "Both K_m and V_max decrease"], 1,
             "Non-competitive inhibitors reduce effective enzyme concentration (lowering V_max) without altering substrate affinity (K_m unchanged).", "Enzyme kinetics")
        ]
    },
    {
        "subject": "Biology", "class_level": "Entrance", "chapter_number": 16,
        "chapter_name": "Experimental Biology, Microscopy & Evolutionary Ecology (BSc-MSc Dual Bridge)",
        "pdf_url": "https://ncert.nic.in/exemplar-problems.php",
        "diagram_key": "bio_cell",
        "exam_tags": ["IISER", "NEST", "BSc-MSc Dual", "NEET"],
        "summary": "Optical vs Electron microscopy resolution (Abbe limit), spectrophotometry & OD600 growth curves, cladistics & phylogenetic trees, r- vs K-selected species, and Hamilton's kin selection.",
        "formulas": [
            {"name": "Abbe Diffraction Resolution Limit", "expression": "d = 0.61 λ / (n sinθ)  =  0.61 λ / NA", "units": "nm"},
            {"name": "Hamilton's Kin Selection Rule", "expression": "r B > C  (relatedness × benefit to recipient > cost to actor)", "units": "ecology"},
            {"name": "Bacterial Exponential Doubling", "expression": "N(t) = N_0 · 2^(t / g)  (g = generation time)", "units": "cells"},
        ],
        "key_points": [
            "Resolution limit d improves (becomes smaller) with SHORTER wavelength λ and HIGHER numerical aperture (NA): Light microscope ~200 nm; Electron microscope (TEM/SEM) ~0.2 nm!",
            "r-selected species (insects, bacteria, weeds): high fecundity, rapid maturity, small body size, unstable habitats, Type III survivorship; K-selected (elephants, humans, whales): few offspring, high parental care, near carrying capacity K, Type I survivorship.",
            "Hamilton's Rule (rB > C) explains evolutionary altruism (e.g., sterile worker bees): relatedness r = 0.5 for full siblings/parent-offspring, 0.25 for half-siblings/grandparents, 0.125 for first cousins!",
            "Cladistics: Monophyletic group (clade) includes an ancestor and ALL its descendants; Paraphyletic excludes some descendants (e.g. 'Reptiles' excluding Birds!)."
        ],
        "common_traps": [
            "Thinking higher magnification alone increases microscopy resolution (resolution is fundamentally bounded by wavelength λ and NA!).",
            "Confusing Type I survivorship (humans — low early mortality) with Type III (oysters/trees — massive early mortality!)."
        ],
        "exam_tips": [
            "For bacterial growth doubling problems in IISER/NEST: divide total time by generation time g to get number of generations n, then multiply N_0 × 2^n!",
            "Remember 100% relatedness r = 1.0 applies to identical (monozygotic) twins."
        ],
        "flashcards": [
            ("Why does an Electron Microscope achieve ~1000x finer resolution than a Compound Light Microscope?", "Accelerated electrons have a vastly shorter de Broglie wavelength λ (~0.004 nm) than visible light (400–700 nm), lowering Abbe limit d = 0.61λ/NA."),
            ("State Hamilton's Rule for the evolution of altruistic behavior (Kin Selection).", "r B > C, where r is genetic relatedness, B is reproductive benefit to recipient, and C is cost to the altruist."),
            ("If 100 E. coli cells have a generation time of 20 minutes, how many cells exist after 2 hours?", "2 hours = 120 min = 6 generations => 100 × 2^6 = 6,400 cells."),
            ("Contrast r-selected and K-selected life-history strategies.", "r-selected: high reproductive rate, minimal parental care, unstable habitats (bacteria, insects). K-selected: few offspring, heavy parental investment, stable habitats near K (mammals).")
        ],
        "mcqs": [
            ("Starting from 50 bacterial cells with a doubling time of 30 minutes, how many cells will be present after 3 hours in log phase?",
             ["1600", "3200", "6400", "300"], 1,
             "3 hours = 180 min => 6 generations => 50 × 2^6 = 50 × 64 = 3200 cells.", "N = N_0 × 2^(t/g)"),
            ("According to Hamilton's rule (rB > C), an organism will sacrifice its own reproductive opportunity (cost C = 1) to save full siblings (r = 0.5) if it saves more than:",
             ["1 sibling", "2 siblings", "4 siblings", "8 siblings"], 1,
             "0.5 × B > 1 => B > 2 full siblings (or > 8 first cousins since r = 0.125!).", "Hamilton's rule rB > C"),
            ("Which ecological strategy characterizes elephants, whales, and humans with low fecundity and high parental investment?",
             ["r-selection with Type III survivorship", "K-selection with Type I survivorship", "r-selection with Type I survivorship", "K-selection with Type III survivorship"], 1,
             "Large mammals near carrying capacity exhibit K-selection and Type I survivorship curves.", "r vs K selection")
        ]
    },
]

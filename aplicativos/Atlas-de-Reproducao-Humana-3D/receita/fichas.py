"""Escreve dados/fichas.json. Cada campo clínico aponta para as fontes que o sustentam.
Campo sem fonte conferida não entra: o aplicativo só mostra o que está aqui."""
import json
import re
from pathlib import Path

N = "https://www.ncbi.nlm.nih.gov/books/"
P = "https://pmc.ncbi.nlm.nih.gov/articles/"
FONTES = {
    "utero": ("Anatomy, Abdomen and Pelvis: Uterus. StatPearls", N + "NBK470297/"),
    "uteroF": ("Physiology, Uterus. StatPearls", N + "NBK557575/"),
    "genF": ("Anatomy, Abdomen and Pelvis: Female Internal Genitals. StatPearls", N + "NBK554601/"),
    "tuba": ("Anatomy, Abdomen and Pelvis: Fallopian Tube. StatPearls", N + "NBK547660/"),
    "tubaR": ("Tubal transport of gametes and embryos: a review. PMC", P + "PMC4171403/"),
    "ectopica": ("Ectopic Pregnancy. StatPearls", N + "NBK539860/"),
    "stic": ("Serous Tubal Intraepithelial Carcinoma: A Concise Review. PMC", P + "PMC7168247/"),
    "ovario": ("Anatomy, Abdomen and Pelvis, Ovary. StatPearls", N + "NBK545187/"),
    "torcaoO": ("Ovarian Torsion. StatPearls", N + "NBK560675/"),
    "largo": ("Anatomy, Abdomen and Pelvis: Broad Ligaments. StatPearls", N + "NBK499943/"),
    "redondo": ("Anatomy, Abdomen and Pelvis: Uterus Round Ligament. StatPearls", N + "NBK499970/"),
    "sampson": ("Sampson's artery: anatomical, surgical and radiologic implications. PubMed", "https://pubmed.ncbi.nlm.nih.gov/41920218/"),
    "artUt": ("Anatomy, Abdomen and Pelvis: Uterine Arteries. StatPearls", N + "NBK482267/"),
    "ureter": ("Ureteral Injury. StatPearls", N + "NBK507817/"),
    "colpo": ("Colposcopy. StatPearls", N + "NBK564514/"),
    "colo": ("Cold Knife Conization of the Cervix. StatPearls", N + "NBK441845/"),
    "pelveF": ("Anatomy, Abdomen and Pelvis: Female Pelvic Cavity. StatPearls", N + "NBK538435/"),
    "vulva": ("Normal Vulvovaginal, Perineal, and Pelvic Anatomy with Reconstructive Considerations. PMC", P + "PMC3312145/"),
    "bexiga": ("Anatomy, Abdomen and Pelvis: Bladder Detrusor Muscle. StatPearls", N + "NBK482181/"),
    "bexigaF": ("Physiology, Bladder. StatPearls", N + "NBK538533/"),
    "traumaGU": ("Lower Genitourinary Trauma. StatPearls", N + "NBK557527/"),
    "reto": ("Anatomy, Abdomen and Pelvis, Rectum. StatPearls", N + "NBK537245/"),
    "ossos": ("Anatomy, Abdomen and Pelvis: Bones (Ilium, Ischium, and Pubis). StatPearls", N + "NBK519524/"),
    "folEst": ("Physiology, Ovarian Follicle Development. StatPearls", N + "NBK532300/"),
    "doisCel": ("Physiology, Ovarian Follicle. StatPearls", "https://www.statpearls.com/point-of-care/26448"),
    "leeds": ("Ovarian follicles. Histology Guide, University of Leeds", "https://www.histology.leeds.ac.uk/female/FRS_ovarian_fol.php"),
    "hOvario": ("Ovary. Leeds Histology Guide", "https://histology.leeds.ac.uk/home/female/ovary/"),
    "hTuba": ("Oviduct. Leeds Histology Guide", "https://www.histology.leeds.ac.uk/female/oviduct.php"),
    "hTubaP": ("Fallopian tube. Dictionary of normal tissue, Human Protein Atlas", "https://v20.proteinatlas.org/learn/dictionary/normal/fallopian+tube"),
    "hTubaS": ("Oviduct. Histology at SIU", "https://histology.siu.edu/erg/oviduct.htm"),
    "hUteroL": ("Uterus. Leeds Histology Guide", "https://histology.leeds.ac.uk/home/female/uterus/"),
    "hUteroS": ("Uterus. Histology at SIU", "https://histology.siu.edu/erg/uterus.htm"),
    "hUteroM": ("Uterus. Histology Guide, University of Minnesota", "https://histologyguide.com/slideview/MHS-223-uterus/18-slide-1.html"),
    "hEndS": ("Endometrium, secretory. Histology at SIU", "https://histology.siu.edu/erg/RE023b.htm"),
    "hCiclo": ("Uterine Cycle. Anatomy and Physiology, UEN Pressbooks", "https://uen.pressbooks.pub/anatomyphysiology2/chapter/uterine-cycle/"),
    "endAtlas": ("Single-cell transcriptomic atlas of the human endometrium. bioRxiv", "https://www.biorxiv.org/content/biorxiv/early/2019/05/08/350538.full.pdf"),
    "decid": ("Decidualization of the human endometrium. PMC", P + "PMC6046526/"),
    "seer": ("Testes. SEER Training Modules, National Cancer Institute", "https://training.seer.cancer.gov/anatomy/reproductive/male/testes.html"),
    "testis": ("Anatomy, Abdomen and Pelvis: Testes. StatPearls", N + "NBK470201/"),
    "escroto": ("Acute Scrotum Pain. StatPearls", N + "NBK470335/"),
    "fisioM": ("Physiology, Male Reproductive System. StatPearls", N + "NBK538429/"),
    "fisioF": ("Physiology, Female Reproduction. StatPearls", N + "NBK537132/"),
    "epidid": ("Epididymitis. StatPearls", N + "NBK430814/"),
    "genM": ("Anatomy, Abdomen and Pelvis, Male Genitourinary Tract. StatPearls", N + "NBK562291/"),
    "vasect": ("Vasectomy. StatPearls", N + "NBK549904/"),
    "deferente": ("Physiological and pharmacological aspects of the vas deferens: an update. PMC", P + "PMC3749770/"),
    "vesicula": ("Anatomy, Abdomen and Pelvis, Seminal Vesicle. StatPearls", N + "NBK499854/"),
    "prostata": ("Anatomy, Abdomen and Pelvis, Prostate. StatPearls", N + "NBK540987/"),
    "prostImg": ("Prostate Imaging. StatPearls", N + "NBK567721/"),
    "penis": ("Anatomy, Abdomen and Pelvis, Penis. StatPearls", N + "NBK482236/"),
    "erecao": ("Physiology, Erection. StatPearls", N + "NBK513278/"),
    "peyronie": ("Peyronie Disease. StatPearls", N + "NBK560628/"),
    "sonda": ("Difficult Foley Catheterization. StatPearls", N + "NBK564404/"),
    "perineo": ("Anatomy, Abdomen and Pelvis: Deep Perineal Space. StatPearls", N + "NBK538272/"),
    "sem1": ("Embryology, Week 1. StatPearls", N + "NBK554562/"),
    "sem2": ("Embryology, Week 2-3. StatPearls", N + "NBK546679/"),
    "fecund": ("Embryology, Fertilization. StatPearls", N + "NBK542186/"),
    "albEgg": ("Eggs. Molecular Biology of the Cell, 4ª ed. NCBI Bookshelf", N + "NBK26842/"),
    "albSp": ("Sperm. Molecular Biology of the Cell, 4ª ed. NCBI Bookshelf", N + "NBK26914/"),
    "albFec": ("Fertilization. Molecular Biology of the Cell, 4ª ed. NCBI Bookshelf", N + "NBK26843/"),
    "frtA": ("New insights into human female reproductive tract development. PMC", P + "PMC5712241/"),
    "frtB": ("Development of the human female reproductive tract. PMC", P + "PMC6234064/"),
    "prostF": ("Development of the human prostate. PMC", P + "PMC6234090/"),
    "amhD": ("Testicular Sertoli Cell Hormones in Differences in Sex Development. PMC", P + "PMC9329667/"),
    "xxM": ("Molecular Characterization of XX Maleness. PMC", P + "PMC6928850/"),
    "insl": ("Expression and Role of INSL3 in the Fetal Testis. PMC", P + "PMC9019166/"),
    "cripto": ("New Insights into the Role of INSL-3 in the Development of Cryptorchidism. PMC", P + "PMC10136475/"),
    "wolffR": ("Regulation of Wolffian duct development. PubMed", "https://pubmed.ncbi.nlm.nih.gov/17077643/"),
    "eferE": ("Estrogens and development of the rete testis, efferent ductules, epididymis and vas deferens. PMC", P + "PMC8026493/"),
    "mrkh": ("Malformations in a cohort of 284 women with Mayer-Rokitansky-Küster-Hauser syndrome. PMC", P + "PMC3489887/"),
    "superf": ("External surface anatomy of the postfolding human embryo. PMC", P + "PMC8602026/"),
    "opt": ("3 dimensional modelling of early human brain development using optical projection tomography. PMC", P + "PMC514604/"),
    "crista": ("Early Gonadal Development and Sex Determination in Mammal. PMC", P + "PMC9323860/"),
    "ooc": ("Making a good egg: human oocyte health, aging, and in vitro development. PMC", P + "PMC10625843/"),
    "apend": ("Clinico-histopathologic presentation of a child with torsion of the epididymal appendage. PMC", P + "PMC12337970/"),
    "gartner": ("A Rare Case of Posterior Vaginal Wall Gartner's Duct Cyst Mimicking as Genital Prolapse. PMC", P + "PMC9754739/"),
    "citoT": ("Functional cytology of the human testis. PubMed", "https://pubmed.ncbi.nlm.nih.gov/1616444/"),
    "sscH": ("Spermatogonial stem cells and spermatogenesis in mice, monkeys and men. PMC", P + "PMC6010318/"),
    "espDur": ("Spermatogenesis in man: an estimate of its duration. PubMed", "https://pubmed.ncbi.nlm.nih.gov/13953583/"),
    "espRna": ("Decoding the Spermatogenesis Program: New Insights from Transcriptomic Analyses. PMC", P + "PMC10722372/"),
    "tubMed": ("Long-term effect of vasectomy on spermatogenesis in men: a morphometric study. PMC", P + "PMC3739648/"),
    "scos": ("Sertoli cells-only syndrome: current clinical approaches and ongoing research trends. PMC", P + "PMC12757265/"),
    "scoBar": ("Aberrant gene expression by Sertoli cells in infertile men with Sertoli cell-only syndrome. PMC", P + "PMC6508736/"),
    "noa": ("Nonobstructive azoospermia: an etiologic review. PMC", P + "PMC12112933/"),
    "peritub": ("Insights into replicative senescence of human testicular peritubular cells. PMC", P + "PMC6803627/"),
    "peritubC": ("The Molecular Signature of Human Testicular Peritubular Cells Revealed by Single-Cell Analysis. PMC", P + "PMC9688777/"),
    "reinke": ("Reinke crystals: Hallmarks of adult Leydig cells in humans. PubMed", "https://pubmed.ncbi.nlm.nih.gov/35661438/"),
    "morfoSp": ("Measurement and significance of sperm morphology. PMC", P + "PMC3739393/"),
    "cumulus": ("Redox Biology of Human Cumulus Cells. PMC", P + "PMC7038817/"),
    "gametoF": ("Genetics, Female Gametogenesis. StatPearls", N + "NBK555917/"),
    "aneu": ("Meiotic Origins of Maternal Age-Related Aneuploidy. PMC", P + "PMC3313661/"),
    "coesao": ("Chromosome cohesion decreases in human eggs with advanced maternal age. PMC", P + "PMC3491123/"),
    "consenso": ("Expert consensus on the morphological evaluation of human cleavage-stage embryos and blastocysts. PMC", P + "PMC10228470/"),
    "implH": ("A historical review of blastocyst implantation research. PMC", P + "PMC6279068/"),
    "placenta": ("The human placenta development and anatomy. PMC", P + "PMC13395887/"),
    "hcg": ("The Role of HCG in Implantation: A Mini-Review. PMC", P + "PMC5486126/"),
    "flagelo": ("Morphological and Molecular Bases of Male Infertility: A Closer Look at Sperm Flagellum. PMC", P + "PMC9956255/"),
    "flagCli": ("Clinical detection, diagnosis and treatment of morphological abnormalities of sperm flagella. PMC", P + "PMC9679630/"),
    "ultraSp": ("Comparative analysis of mammalian sperm ultrastructure. PMC", P + "PMC6696699/"),
    "mitoHer": ("Regulation of Mitochondrial Genome Inheritance by Autophagy and Ubiquitin-Proteasome System. PMC", P + "PMC4083708/"),
    "dcp": ("Primary Ciliary Dysfunction. StatPearls", N + "NBK448201/"),
    "dcpM": ("Diagnostics and Management of Male Infertility in Primary Ciliary Dyskinesia. PMC", P + "PMC8467018/"),
    "albMito": ("The Mitochondrion. Molecular Biology of the Cell, 4ª ed. NCBI Bookshelf", N + "NBK26894/"),
    "coopMito": ("Mitochondria. The Cell, 2ª ed. NCBI Bookshelf", N + "NBK9896/"),
    "oxfos": ("Biochemistry, Oxidative Phosphorylation. StatPearls", N + "NBK553192/"),
    "ovUltra": ("Cytoplasmic maturation in human oocytes: an ultrastructural study. PMC", P + "PMC7786262/"),
    "ovMiv": ("Ultrastructure of in vitro Matured Human Oocytes. PMC", P + "PMC3955526/"),
    "ovVit": ("Ultrastructural characteristics of human oocytes vitrified before and after in vitro maturation. PMC", P + "PMC5593089/"),
    "ovFuso": ("Error-prone chromosome-mediated spindle assembly favors chromosome segregation defects in human oocytes. PMC", P + "PMC4477045/"),
    "ovMito": ("The impact of mitochondrial function/dysfunction on IVF and new treatment possibilities for infertility. PMC", P + "PMC4297407/"),
    "ovDialogo": ("Mammalian cumulus-oocyte complex communication: a dialog through long and short distance messaging. PMC", P + "PMC9107539/"),
    "ossosV": ("Anatomy, Bony Pelvis and Lower Limb: Pelvis Bones. StatPearls", N + "NBK545204/"),
    "anelP": ("Pelvic Ring Injuries. StatPearls", N + "NBK544330/"),
    "inerOsso": ("Mechanisms of bone pain: Progress in research from bench to bedside. PMC", P + "PMC9170780/"),
    "sacro": ("Anatomy, Back, Sacral Vertebrae. StatPearls", N + "NBK551653/"),
    "coccix": ("Anatomy, Back, Coccygeal Vertebrae. StatPearls", N + "NBK549870/"),
    "pelve": ("Anatomy, Abdomen and Pelvis, Pelvis. StatPearls", N + "NBK482258/"),
    "sacroFr": ("Sacral fractures: issues, challenges, solutions. PMC", P + "PMC7265089/"),
    "esplanc": ("Anatomy, Back, Splanchnic Nerve. StatPearls", N + "NBK549856/"),
    "uteroIn": ("Advanced Insights into Human Uterine Innervation. PMC", P + "PMC10932059/"),
    "genitof": ("Anatomy, Abdomen and Pelvis: Genitofemoral Nerve. StatPearls", N + "NBK430733/"),
    "ligOv": ("Laparoscopic uteroovarian ligament truncation and uterosacral oophoropexy for idiopathic recurrent ovarian torsion. PMC", P + "PMC5415195/"),
    "retorcao": ("How can the risk of ovarian retorsion be reduced? PMC", P + "PMC6031141/"),
    "dorEsc": ("Anatomy and physiology of chronic scrotal pain. PMC", P + "PMC5503924/"),
    "denerv": ("Microsurgical Testicular Denervation for the Treatment of Chronic Testicular Pain. PMC", P + "PMC2694241/"),
    "bulboesp": ("Applied Anatomy of Bulbospongiosus Muscle: a Narrative Review. PMC", P + "PMC12974980/"),
    "erecaoR": ("Physiology of Penile Erection and Pathophysiology of Erectile Dysfunction. PMC", P + "PMC1351051/"),
    "uretraH": ("Histology, Male Urethra. StatPearls", N + "NBK542238/"),
    "caPenis": ("Penile Cancer and Penile Intraepithelial Neoplasia. StatPearls", N + "NBK499930/"),
    "balanite": ("Balanitis. StatPearls", N + "NBK537143/"),
    "torcaoT": ("Testicular torsion with preserved flow: key sonographic features and value-added approach to diagnosis. PMC, 2018", P + "PMC5895684/"),
    "ovMetab": ("Energy metabolism of follicular environment during oocyte growth and maturation. PMC, 2020", P + "PMC7040205/"),
    "dnaSp": ("Molecular basis for maternal inheritance of human mitochondrial DNA. Nature Genetics, 2023. PubMed", "https://pubmed.ncbi.nlm.nih.gov/37723262/"),
    "ectSitios": ("Sites of ectopic pregnancy: a 10 year population-based study of 1800 cases. Human Reproduction, 2002. PubMed", "https://pubmed.ncbi.nlm.nih.gov/12456628/"),
    "rupInoss": ("The International Network of Obstetric Survey Systems study of uterine rupture. BJOG, 2019. PubMed", "https://pubmed.ncbi.nlm.nih.gov/29727918/"),
    "rupUk": ("Uterine Rupture by Intended Mode of Delivery in the UK: A National Case-Control Study. PMC, 2012", P + "PMC3302846/"),
    "escAnat": ("Anatomy, Abdomen and Pelvis, Scrotum. StatPearls", N + "NBK549893/"),
    "escRec": ("Crafting Contours: A Comprehensive Guide to Scrotal Reconstruction. PMC", P + "PMC10890180/"),
    "paredeN": ("Anatomy, Anterolateral Abdominal Wall Nerves. StatPearls", N + "NBK556034/"),
    "paredeA": ("Anatomy, Abdomen and Pelvis: Arteries and Veins. StatPearls", N + "NBK560486/"),
    "pfann": ("The Pfannenstiel incision as a source of chronic pain. PubMed", "https://pubmed.ncbi.nlm.nih.gov/18378742/"),
    "penisRec": ("Normal Penile, Scrotal, and Perineal Anatomy with Reconstructive Considerations. PMC", P + "PMC3312188/"),
    "ureterA": ("Anatomy, Abdomen and Pelvis Ureter. StatPearls", N + "NBK532980/"),
    "litiase": ("Ureterolithiasis. StatPearls", N + "NBK560674/"),
    "varic": ("Varicocele: A Review. PMC", P + "PMC5005088/"),
    "dvc": ("The progress of dorsal vascular complex control strategy in radical prostatectomy. PMC", P + "PMC9972062/"),
    "venoOcl": ("Abnormal deep dorsal vein resulting in veno-occlusive erectile dysfunction. PMC", P + "PMC5775804/"),
    "prostRad": ("A Review of Surgical Techniques for Radical Prostatectomy. PMC", P + "PMC1477597/"),
    "canalA": ("Anatomy, Abdomen and Pelvis: Anal Canal. StatPearls", N + "NBK554531/"),
    "trianA": ("Anatomy, Abdomen and Pelvis: Anal Triangle. StatPearls", N + "NBK557585/"),
    "pudendo": ("Anatomy, Abdomen and Pelvis, Pudendal Nerve. StatPearls", N + "NBK554736/"),
    "traumaAn": ("Anorectal and Perineal Trauma. StatPearls", N + "NBK551636/"),
    "lacera": ("Obstetric Perineal Lacerations. StatPearls", N + "NBK559068/"),
    "levant": ("Anatomy, Abdomen and Pelvis: Levator Ani Muscle. StatPearls", N + "NBK556078/"),
    "prolapso": ("Pelvic Organ Prolapse. StatPearls", N + "NBK563229/"),
    "esfU": ("Anatomy, Abdomen and Pelvis, Sphincter Urethrae. StatPearls", N + "NBK482438/"),
    "vulvaRm": ("Under the hood: vulvar anatomy and pathology with a focus on MRI. PMC", P + "PMC13013239/"),
    "ituM": ("Recurrent uncomplicated lower urinary tract infections in women. PMC", P + "PMC12042170/"),
    "veiaP": ("Pelvic venous congestion syndrome: female venous congestive syndromes and endovascular treatment options. PMC", P + "PMC10115924/"),
    "wertheim": ("Troublesome Venous Bleeding During Wertheim's Hysterectomy. PMC", P + "PMC6708032/"),
    "uretGin": ("Safeguarding the Ureter: Strategies to Prevent Intraoperative Ureteric Injury in Gynaecological Surgery. PMC", P + "PMC13222505/"),
    "ipAlto": ("High-level resection of the infundibulopelvic ligament during surgery of epithelial ovarian cancer is necessary. PMC", P + "PMC13215139/"),
    "receptiv": ("Endometrial Receptivity. StatPearls", N + "NBK587449/"),
}

FUN, VAS, INE, CLI, NOTA = "Função", "Vascularização", "Inervação", "Correlação clínica", "Sobre este modelo"
E = {}


NAO_APLICA, PENDENTE = "Não se aplica", "Pendente"


def ficha(ident, nome, latim, ingles, camada, cor, *campos):
    """Cada campo: título, texto, fontes e, se for o caso, o estado: NAO_APLICA ou PENDENTE."""
    E[ident] = dict(nome=nome, latim=latim, ingles=ingles, camada=camada, cor=cor,
                    campos=[dict(titulo=t, texto=x, fontes=f.split(), **(dict(estado=e[0]) if e else {})) for t, x, f, *e in campos])


VASO = (VAS, "Esta ficha é de uma artéria. A origem e o que ela irriga estão em Função.", "", NAO_APLICA)


UT_VAS = "Artéria uterina, principal, com contribuição da artéria ovariana. Na parede, ela se divide em arqueadas e radiais; no endométrio, em basais e espirais."
UT_INE = "Plexo uterovaginal, que vem do plexo hipogástrico inferior. Esse plexo é misto: as fibras simpáticas chegam sobretudo pelos nervos hipogástricos, e as parassimpáticas, pelos nervos esplâncnicos pélvicos (S2 a S4)."
ficha("fundo_utero", "Fundo do útero", "Fundus uteri", "Fundus of uterus", "orgaos", "#c4625f",
      (FUN, "Parte do útero acima da entrada das tubas. Integra a parede muscular que abriga a gestação.", "utero"),
      (VAS, UT_VAS, "utero"), (INE, UT_INE, "uteroF"),
      (CLI, "A drenagem linfática do fundo segue para os linfonodos para-aórticos, diferente do corpo e do colo, que drenam para os ilíacos. Isso pesa no estadiamento de tumores.", "uteroF"))
ficha("corpo_utero", "Corpo do útero", "Corpus uteri", "Body of uterus", "orgaos", "#cb6d68",
      (FUN, "Maior parte do útero. O endométrio que reveste a cavidade é onde o blastocisto se implanta.", "utero sem1"),
      (VAS, UT_VAS, "utero"), (INE, UT_INE, "uteroF"),
      (CLI, "Drenagem linfática para os linfonodos ilíacos internos e externos.", "uteroF"))
ficha("istmo_utero", "Istmo do útero (segmento inferior)", "Isthmus uteri", "Lower uterine segment", "orgaos", "#d57f77",
      (FUN, "Faixa de transição entre o corpo e o colo do útero.", "utero"),
      (VAS, "Artéria uterina e seus ramos.", "utero"), (INE, UT_INE, "uteroF"),
      (CLI, "A ruptura uterina é rara e se concentra em quem já teve cesariana. Num estudo de vários países, a ruptura completa ocorreu em 22 a cada 10 mil partos com cesariana anterior e em 0,6 a cada 10 mil sem ela. No Reino Unido, entre mulheres com cesariana anterior, foram 2,1 por mil ao planejar parto vaginal e 0,3 por mil ao planejar nova cesariana.", "rupInoss rupUk"))
ficha("colo_utero", "Colo do útero", "Cervix uteri", "Uterine cervix", "orgaos", "#dc8f86",
      (FUN, "Une a cavidade uterina à vagina. A ectocérvice tem epitélio escamoso estratificado, e a endocérvice, epitélio colunar.", "colo"),
      (VAS, "Ramo descendente da artéria uterina.", "uteroF"), (INE, UT_INE, "uteroF"),
      (CLI, "A zona de transformação é o local mais frequente de displasia e de transformação maligna. Quase todos os casos de câncer do colo resultam de infecção persistente por HPV carcinogênico.", "colo colpo"))
ficha("corno_uterino", "Corno do útero", "Cornu uteri", "Uterine horn (cornu)", "orgaos", "#cf7269",
      (FUN, "Ângulo lateral superior do útero, onde a tuba entra na parede uterina. É também onde se prende o ligamento redondo.", "tuba redondo"),
      (VAS, "Região em que ramos das artérias uterina e ovariana se comunicam.", "tuba"),
      (INE, "A mesma do útero, do qual o corno faz parte. " + UT_INE, "uteroF"),
      (CLI, "A gestação intersticial está associada a hemoperitônio e a hemorragia com risco de vida. Foi 2,4% de todas as ectópicas numa série francesa de 1.800 casos operados.", "ectopica ectSitios"))
ficha("vagina", "Vagina", "Vagina", "Vagina", "orgaos", "#e0a099",
      (FUN, "Tubo fibromuscular que vai do vestíbulo da vulva ao colo do útero.", "genF"),
      (VAS, "Artéria vaginal, com origem descrita na artéria uterina ou na ilíaca interna, conforme a fonte. Veias vaginais drenam para as ilíacas internas.", "genF pelveF"),
      (INE, "Dois terços superiores: plexo uterovaginal, visceral. Terço inferior: nervo pudendo, somático.", "vulva"),
      (CLI, "A diferença de inervação explica a sensibilidade somática do terço inferior. O peritônio atrás do útero continua sobre o reto e forma a escavação retouterina (fundo de saco de Douglas).", "vulva genF"))
TU_VAS = "Parte lateral: artéria ovariana. Parte medial: ramo ascendente da artéria uterina. As duas se anastomosam."
TU_INE = "Fibras simpáticas e parassimpáticas do sistema autônomo. As simpáticas predominam no istmo."
ficha("istmo_tuba", "Istmo da tuba uterina", "Isthmus tubae uterinae", "Isthmus of uterine tube", "orgaos", "#d98a72",
      (FUN, "Segmento da tuba ao lado do útero. Conduz gametas e embrião entre a ampola e a cavidade uterina.", "tuba tubaR"),
      (VAS, TU_VAS, "tuba"), (INE, TU_INE, "tubaR"),
      (CLI, "É um dos locais possíveis de gestação ectópica: 12% numa série francesa de 1.800 casos operados.", "ectSitios"))
ficha("ampola_tuba", "Ampola da tuba uterina", "Ampulla tubae uterinae", "Ampulla of uterine tube", "orgaos", "#e19a80",
      (FUN, "Local mais comum da fecundação. Corresponde a mais da metade do comprimento da tuba.", "tuba tubaR"),
      (VAS, TU_VAS, "tuba"), (INE, TU_INE, "tubaR"),
      (CLI, "É o local mais frequente de gestação ectópica: 70% de todas as ectópicas numa série francesa de 1.800 casos operados.", "ectSitios ectopica"))
ficha("infundibulo_tuba", "Infundíbulo da tuba uterina", "Infundibulum tubae uterinae", "Infundibulum of uterine tube", "orgaos", "#dd8f86",
      (FUN, "Extremidade em funil, que se abre para a cavidade peritoneal pelo óstio abdominal.", "tuba"),
      (VAS, TU_VAS, "tuba"), (INE, TU_INE, "tubaR"),
      (CLI, "A gestação ectópica também ocorre na parte final da tuba. Numa série francesa de 1.800 casos operados, 11,1% estavam nas fímbrias. A série não dá um número só para o infundíbulo.", "ectSitios"))
ficha("fimbrias", "Fímbrias da tuba uterina", "Fimbriae tubae uterinae", "Fimbriae of uterine tube", "orgaos", "#c9596b",
      (FUN, "Prolongamentos que captam o ovócito liberado pelo ovário.", "tuba"),
      (VAS, TU_VAS, "tuba"), (INE, TU_INE, "tubaR"),
      (CLI, "É o local mais comum do carcinoma seroso tubário intraepitelial (STIC), considerado precursor de boa parte dos carcinomas serosos de alto grau. A tuba não é a única origem desses tumores.", "stic"))
ficha("ovario", "Ovário", "Ovarium", "Ovary", "orgaos", "#ead2b4",
      (FUN, "Gônada feminina. Abriga e amadurece os ovócitos e libera o ovócito secundário na ovulação.", "ovario gametoF"),
      (VAS, "Artéria ovariana, ramo da aorta abdominal abaixo da artéria renal, por volta de L2. Chega pelo ligamento suspensor e pode se anastomosar com a artéria uterina.", "ovario"),
      (INE, "Simpática por duas vias: plexo ovariano, pelo ligamento suspensor, e nervo ovariano superior, pelo ligamento útero-ovárico.", "ovario"),
      (CLI, "Na torção, a dupla irrigação faz com que fluxo presente no Doppler não exclua o diagnóstico. É mais comum à direita.", "torcaoO"))
ficha("ligamento_ovario", "Ligamento útero-ovárico", "Ligamentum ovarii proprium", "Ovarian ligament", "vasos", "#e9d9c6",
      (FUN, "Liga o ovário à face lateral do útero.", "largo"),
      (VAS, "Segundo o StatPearls, não contém vasos sanguíneos.", "largo"),
      (INE, "Conduz o nervo ovariano superior até o ovário.", "ovario"),
      (CLI, "O ligamento alongado é apontado como possível causa de torção ovariana recorrente. Encurtá-lo por plicatura é uma das técnicas descritas para reduzir a recidiva.", "ligOv retorcao"))
ficha("ligamento_redondo", "Ligamento redondo do útero", "Ligamentum teres uteri", "Round ligament of uterus", "vasos", "#e6cfb8",
      (FUN, "Vai do corno do útero ao anel inguinal profundo, atravessa o canal inguinal e termina nos lábios maiores e no monte do púbis. É remanescente do gubernáculo.", "redondo"),
      (VAS, "Artéria de Sampson. A origem varia entre as fontes: artéria uterina ou epigástrica inferior e ilíaca externa.", "redondo sampson"),
      (INE, "Falta fonte que descreva as fibras próprias do ligamento. O que está descrito é a relação: o ramo genital do nervo genitofemoral corre ao lado dele.", "genitof", PENDENTE),
      (CLI, "A ligadura inadequada da artéria de Sampson em cirurgia de hérnia inguinal pode causar hemorragia pós-operatória.", "sampson"),
      (NOTA, "O acervo de origem traz os nomes direito e esquerdo invertidos nesta peça. Aqui o lado vem da posição no corpo.", ""))
ficha("arteria_uterina", "Artéria uterina", "Arteria uterina", "Uterine artery", "vasos", "#c8202f",
      (FUN, "Principal irrigação do útero. Vem da artéria ilíaca interna e chega pelo ligamento cardinal.", "utero largo"),
      VASO,
      (INE, "Fibras simpáticas na parede do vaso, entre as camadas média e adventícia. A ação é principalmente vasoconstritora e regula o fluxo.", "uteroIn"),
      (CLI, "O ureter passa por baixo da artéria uterina, a regra da “água sob a ponte”. O cruzamento fica a cerca de 1 cm lateral ao óstio interno, ponto de risco na histerectomia.", "largo artUt ureter"),
      (NOTA, "Só o trecho próximo ao útero está representado.", ""))
BX_INE = "Simpática de T10 a L2 e parassimpática de S2 a S4, pelo plexo pélvico."
ficha("bexiga_f", "Bexiga urinária", "Vesica urinaria", "Urinary bladder", "vizinhos", "#d8b46a",
      (FUN, "Armazena e elimina a urina. O estímulo parassimpático contrai o detrusor e relaxa o esfíncter interno.", "bexigaF"),
      (VAS, "Parte superior: artéria vesical superior. Parte inferior, na mulher: artéria vaginal.", "bexiga"),
      (INE, BX_INE, "traumaGU"),
      (CLI, "Fica à frente do útero, separada dele pela escavação vesicouterina, relação importante na cirurgia pélvica.", "pelveF traumaGU"))
OS_INE = "No osso humano, o periósteo é a parte com mais fibras nervosas, sensitivas e autônomas. Falta fonte que diga quais nervos chegam a "
QUADRIL = [
    (VAS, "Ramos das artérias ilíacas interna e externa.", "ossosV"),
    (INE, OS_INE + "cada parte deste osso.", "inerOsso", PENDENTE),
    (CLI, "Nas fraturas do anel pélvico, o plexo venoso é fonte comum de sangramento, em cerca de 80% dos casos. O hematoma retroperitoneal pode chegar a 4 litros.", "anelP")]
SA_INE = OS_INE + "este osso. Os nervos S1 a S4 apenas passam por ele, pelos quatro pares de forames sacrais, e S5 sai pelo hiato sacral."
SA_CLI = "O risco de lesão neurológica na fratura do sacro cresce em direção à linha média: cerca de 6% na asa, 28% nos forames e 56% no canal sacral, onde pode haver síndrome da cauda equina."
RT_INE = "Simpática pelos nervos esplâncnicos lombares, de L1 e L2. Parassimpática pelos nervos esplâncnicos pélvicos, de S2 a S4, que também conduzem a sensação de distensão."
RT_VAS = "Artéria retal superior, continuação da mesentérica inferior; retal média, da ilíaca interna; e retal inferior, da pudenda interna."
ficha("reto_f", "Reto", "Rectum", "Rectum", "vizinhos", "#b98a78",
      (FUN, "Segmento final do intestino grosso antes do canal anal. Na mulher, fica atrás do útero e da vagina.", "reto genF"),
      (VAS, RT_VAS, "reto"), (INE, RT_INE, "reto esplanc"),
      (CLI, "Entre o útero e o reto está a escavação retouterina (fundo de saco de Douglas).", "genF"))
ficha("osso_quadril_f", "Osso do quadril", "Os coxae", "Hip bone", "ossos", "#e8dcc3",
      (FUN, "Formado pelo ílio, ísquio e púbis. Com o sacro e o cóccix, forma a pelve óssea que contém os órgãos reprodutores.", "ossos"), *QUADRIL)
ficha("sacro_f", "Sacro e cóccix", "Os sacrum et os coccygis", "Sacrum and coccyx", "ossos", "#e2d4b8",
      (FUN, "Parede posterior da pelve óssea.", "ossos"),
      (VAS, "Artérias sacrais laterais, ramos da ilíaca interna, e sacral mediana, ramo da aorta. Irrigam também o cóccix.", "sacro coccix"),
      (INE, SA_INE, "inerOsso sacro", PENDENTE),
      (CLI, SA_CLI + " No cóccix, queda ou parto podem causar subluxação ou fratura e levar à coccidínia.", "sacroFr pelve"))

ficha("testiculo", "Testículo", "Testis", "Testis", "orgaos", "#ead6c2",
      (FUN, "Gônada masculina. Produz os espermatozoides e a testosterona.", "fisioM"),
      (VAS, "Artéria testicular, ramo da aorta abdominal logo abaixo das renais, com apoio das artérias do ducto deferente e cremastérica. O plexo pampiniforme drena para a veia testicular: a direita vai para a cava inferior, e a esquerda, para a veia renal esquerda.", "testis escroto"),
      (INE, "Plexo testicular, com fibras dos plexos renal e aórtico.", "testis"),
      (CLI, "A torção do cordão espermático compromete a perfusão do testículo e é emergência cirúrgica. Fluxo presente no Doppler não exclui torção, sobretudo a parcial e a intermitente. A drenagem linfática vai para os linfonodos para-aórticos, e a do escroto, para os inguinais.", "torcaoT escroto epidid testis"))
ficha("epididimo", "Epidídimo", "Epididymis", "Epididymis", "orgaos", "#cf9a6b",
      (FUN, "Tubo enovelado na borda posterior do testículo, com cabeça, corpo e cauda. Nele os espermatozoides amadurecem e ganham motilidade, em cerca de 12 dias, e ficam guardados na cauda.", "testis fisioM"),
      (VAS, "Artéria testicular, com contribuição das artérias deferencial e cremastérica.", "escroto"),
      (INE, "Nervos espermáticos superiores, dos plexos renal e intermesentérico; médios, do plexo hipogástrico superior; e inferiores, do plexo pélvico.", "dorEsc"),
      (CLI, "Na epididimite, a dor à palpação fica nas faces posterior e superior do testículo. É preciso diferenciá-la da torção testicular.", "epidid"),
      (NOTA, "O acervo de origem só traz a cabeça. O corpo e a cauda foram modelados para este atlas, e o lado direito é o espelho do esquerdo.", ""))
ficha("ducto_deferente", "Ducto deferente", "Ductus deferens", "Vas deferens", "orgaos", "#e3caa2",
      (FUN, "Continua a cauda do epidídimo e leva os espermatozoides até a próstata. A parte final se une ao ducto excretor da vesícula seminal e forma o ducto ejaculatório.", "testis genM"),
      (VAS, "Artéria do ducto deferente, ramo da artéria vesical inferior.", "escroto vasect"),
      (INE, "Fibras autônomas pós-ganglionares, vindas principalmente dos gânglios pélvicos.", "deferente"),
      (CLI, "É a estrutura interrompida na vasectomia.", "vasect"))
ficha("vesicula_seminal", "Vesícula seminal", "Glandula vesiculosa", "Seminal vesicle", "orgaos", "#d9a57e",
      (FUN, "Produz a maior parte do líquido seminal, cerca de 65% a 75% do volume na maioria das fontes, rico em frutose para o espermatozoide.", "vesicula"),
      (VAS, "Artérias vesical média, vesical inferior e retal média. Drenagem pelo plexo venoso vesical.", "vesicula"),
      (INE, "Simpática, pelos nervos hipogástricos, que passam pelo plexo hipogástrico inferior. Esse plexo é misto.", "vesicula uteroIn"),
      (CLI, "Ausência de frutose no sêmen sugere agenesia bilateral ou obstrução.", "vesicula"))
ficha("prostata", "Próstata", "Prostata", "Prostate", "orgaos", "#b45a5f",
      (FUN, "Glândula abaixo da bexiga, em torno da uretra. Contribui para o líquido seminal.", "prostata"),
      (VAS, "Artéria vesical inferior, principal, com contribuição da retal média e da pudenda interna.", "prostata"),
      (INE, "Simpática pelo nervo hipogástrico e parassimpática pelo nervo pélvico.", "prostata"),
      (CLI, "A maioria dos cânceres surge na zona periférica. A hiperplasia benigna costuma surgir na zona de transição. A glândula fica à frente do reto, por onde é examinada ao toque.", "prostImg prostata reto"))
ficha("uretra", "Uretra masculina", "Urethra masculina", "Male urethra", "orgaos", "#f0d58e",
      (FUN, "Conduz urina e sêmen. Tem as partes prostática, membranosa, bulbar e peniana.", "genM"),
      (VAS, "Artérias vesical inferior, bulbouretral e pudenda interna.", "uretraH"),
      (INE, "O esfíncter externo, na parte membranosa, é controlado pelo nervo pudendo (S2 a S4).", "perineo"),
      (CLI, "A uretra bulbar é o local mais comum de estenose, por cateterismo ou por queda a cavaleiro. A parte membranosa é vulnerável nas fraturas da pelve.", "sonda"))
ficha("corpo_cavernoso", "Corpos cavernosos do pênis", "Corpora cavernosa penis", "Corpora cavernosa", "orgaos", "#b8605c",
      (FUN, "Par de câmaras eréteis dorsais, envoltas pela túnica albugínea.", "penis"),
      (VAS, "Artérias profundas do pênis, ramos da pudenda interna, que correm no centro de cada corpo e dão as artérias helicinas.", "penis"),
      (INE, "Nervos cavernosos, com fibras parassimpáticas para as artérias helicinas.", "penis"),
      (CLI, "Na doença de Peyronie, uma placa fibrosa na túnica albugínea curva o pênis ereto para o lado afetado.", "peyronie"))
ficha("corpo_esponjoso", "Corpo esponjoso do pênis", "Corpus spongiosum penis", "Corpus spongiosum", "orgaos", "#ca8480",
      (FUN, "Câmara erétil ventral, que envolve a uretra e se alarga na glande.", "penis"),
      (VAS, "Ramos da artéria pudenda interna. A artéria do bulbo irriga o bulbo, a uretra e a glândula bulbouretral.", "penis"),
      (INE, "Ramos finos dos nervos perineais, vindos do pudendo, entram no corpo esponjoso na junção com o músculo bulboesponjoso. As fibras autônomas chegam pelos nervos cavernosos.", "bulboesp erecaoR"),
      (CLI, "Na ereção, a pressão no corpo esponjoso é cerca de um terço da dos corpos cavernosos, porque a túnica albugínea ali é mais fraca e elástica.", "erecao"))
ficha("glande", "Glande do pênis", "Glans penis", "Glans penis", "orgaos", "#d58f8b",
      (FUN, "Expansão distal do corpo esponjoso.", "penis"),
      (VAS, "Artéria dorsal do pênis.", "erecao"),
      (INE, "Nervo dorsal do pênis, ramo do nervo pudendo (S2 a S4).", "penis"),
      (CLI, "Glande, sulco coronal e prepúcio são os locais comuns de lesão no câncer de pênis, que costuma aparecer como úlcera ou nódulo indolor. Na balanite que não responde ao tratamento ou tem diagnóstico incerto, a biópsia pode ser necessária.", "caPenis balanite"))
ficha("arteria_testicular", "Artéria testicular", "Arteria testicularis", "Testicular artery", "vasos", "#c8202f",
      (FUN, "Nasce na aorta abdominal, logo abaixo das artérias renais, e irriga o testículo.", "testis"),
      VASO, (INE, "Fibras simpáticas acompanham a artéria até o testículo.", "denerv dorEsc"),
      (CLI, "As artérias cremastérica e do ducto deferente podem manter a irrigação do testículo quando a artéria testicular é lesada ou ligada.", "testis"))
ficha("bexiga_m", "Bexiga urinária", "Vesica urinaria", "Urinary bladder", "vizinhos", "#d8b46a",
      (FUN, "Armazena e elimina a urina. O estímulo parassimpático contrai o detrusor e relaxa o esfíncter interno.", "bexigaF"),
      (VAS, "Parte superior: artéria vesical superior. Parte inferior, no homem: artéria vesical inferior.", "bexiga"),
      (INE, BX_INE, "traumaGU"),
      (CLI, "O aumento do lobo mediano da próstata, logo abaixo, pode comprimir a uretra e dificultar o cateterismo.", "sonda"))
ficha("reto_m", "Reto", "Rectum", "Rectum", "vizinhos", "#b98a78",
      (FUN, "Segmento final do intestino grosso antes do canal anal. No homem, fica atrás da bexiga, das vesículas seminais e da próstata.", "reto"),
      (VAS, RT_VAS, "reto"), (INE, RT_INE, "reto esplanc"),
      (CLI, "Essa relação permite palpar a próstata pelo toque retal.", "reto"))
ficha("osso_quadril_m", "Osso do quadril", "Os coxae", "Hip bone", "ossos", "#e8dcc3",
      (FUN, "Formado pelo ílio, ísquio e púbis. Com o sacro e o cóccix, forma a pelve óssea.", "ossos"), *QUADRIL)
ficha("sacro_m", "Sacro", "Os sacrum", "Sacrum", "ossos", "#e2d4b8",
      (FUN, "Parede posterior da pelve óssea.", "ossos"),
      (VAS, "Artérias sacrais laterais, ramos da ilíaca interna, e sacral mediana, ramo da aorta.", "sacro coccix"),
      (INE, SA_INE, "inerOsso sacro", PENDENTE), (CLI, SA_CLI, "sacroFr"))

# ---------- camadas de fora: pele, músculos, ureteres e veias ----------
VEIA = (VAS, "Esta ficha é de uma veia. De onde ela vem e para onde drena está em Função.", "", NAO_APLICA)
PELE_VAS = "Artérias epigástrica superficial e circunflexa ilíaca superficial, ramos da femoral."
PELE_INE = "Na parte baixa do abdome, nervos ílio-hipogástrico e ilioinguinal, ramos de L1. O ilioinguinal também chega ao monte do púbis e à parte anterior "
PELE_CLI = (CLI, "A incisão de Pfannenstiel pode lesar os nervos ilioinguinal e ílio-hipogástrico. Num estudo com 690 mulheres, um terço tinha dor crônica no local da incisão.", "paredeN pfann")
RECORTE = "Só aparece a faixa do abdome às coxas. "
UR_FUN = "Leva a urina do rim à bexiga. "
UR_VAS = "Em segmentos: perto do rim, ramos da artéria renal; no meio, da aorta, da ilíaca comum e da gonadal; no trecho final, da ilíaca interna."
UR_INE = "Simpática de T10 a L2 e parassimpática de S2 a S4. A dor é referida nos dermátomos de T12 a L2."
UR_CLI = "Os cálculos costumam parar nos três pontos estreitos: a junção com a pelve renal, a borda da pelve e a entrada na bexiga."
UR_NOTA = (NOTA, "Só o trecho da pelve está representado.", "")
EA_FUN = "Músculo de controle voluntário. Mantém o canal anal fechado para adiar a evacuação e relaxa para permiti-la."
EA_VAS = "Artéria retal inferior, ramo da pudenda interna."
EA_INE = "Nervo retal inferior, ramo do pudendo."
ficha("pele_m", "Pele e parede do corpo", "Integumentum commune", "Skin and body wall", "pele", "#d9a184",
      (FUN, "Contorno do corpo. Serve de referência para localizar os órgãos por dentro.", "", NAO_APLICA),
      (VAS, PELE_VAS, "paredeA"), (INE, PELE_INE + "do escroto.", "paredeN"), PELE_CLI,
      (NOTA, RECORTE + "No corte, a textura e a espessura de cada parte são um desenho ilustrativo: o modelo traz só a superfície. A espessura real varia conforme o lugar e a pessoa.", ""))
ficha("pele_penis", "Pênis (pele)", "Penis", "Penis (skin)", "pele", "#cf9379",
      (FUN, "Cobre os corpos eréteis e a glande. A pele, a coroa e a glande têm muitas terminações nervosas livres, que formam o nervo dorsal do pênis.", "erecao"),
      (VAS, "Ramos superficiais e profundos das artérias pudendas externas, que vêm da femoral.", "penis penisRec"),
      (INE, "Nervo dorsal do pênis, ramo do nervo pudendo (S2 a S4).", "penis"),
      (CLI, "Glande, sulco coronal e prepúcio são os locais comuns de lesão no câncer de pênis.", "caPenis"),
      (NOTA, "O acervo não separa o prepúcio.", ""))
ficha("escroto", "Escroto", "Scrotum", "Scrotum", "pele", "#b9785f",
      (FUN, "Abriga os testículos e os mantém alguns graus abaixo da temperatura do corpo, o que é essencial para produzir espermatozoides. O músculo dartos, com o cremaster, ajusta a posição deles.", "escAnat escRec"),
      (VAS, "Ramos das artérias pudendas externa e interna.", "escAnat"),
      (INE, "Na frente, nervo ilioinguinal; na parte anterolateral, ramo genital do genitofemoral; atrás, ramos perineais do pudendo; embaixo, ramos do cutâneo femoral posterior.", "dorEsc"),
      (CLI, "A gangrena de Fournier é uma infecção necrosante dos genitais e do períneo, de progressão rápida e com risco de morte. A drenagem linfática do escroto vai para os linfonodos inguinais, e a do testículo, para os para-aórticos.", "escRec testis"),
      (NOTA, "As camadas da parede e o septo não estão separados.", ""))
ficha("ureter_m", "Ureter", "Ureter", "Ureter", "vizinhos", "#e2c04f",
      (FUN, UR_FUN + "Entra na bexiga pela parte de trás.", "ureterA"), (VAS, UR_VAS, "ureterA"), (INE, UR_INE, "litiase genM"), (CLI, UR_CLI, "litiase"), UR_NOTA)
ficha("veia_testicular", "Veia testicular", "Vena testicularis", "Testicular vein", "vasos", "#4f74c9",
      (FUN, "Recebe o sangue do plexo pampiniforme, que drena o testículo. A direita termina na veia cava inferior, e a esquerda, na veia renal esquerda.", "varic"),
      VEIA, (INE, "Falta fonte que descreva as fibras próprias desta veia.", "", PENDENTE),
      (CLI, "Varicocele é a dilatação das veias do plexo pampiniforme. É mais comum à esquerda: a veia desse lado é mais longa e chega à veia renal em ângulo reto.", "varic"),
      (NOTA, "Só o trecho da pelve está representado. O plexo aparece como um vaso único.", ""))
ficha("veia_dorsal_penis", "Veia dorsal profunda do pênis", "Vena dorsalis profunda penis", "Deep dorsal vein of penis", "vasos", "#4f74c9",
      (FUN, "Recebe as veias emissárias, que atravessam a túnica albugínea, e drena os corpos eréteis para o plexo venoso à frente da próstata.", "venoOcl dvc"),
      VEIA, (INE, "Falta fonte que descreva as fibras próprias desta veia.", "", PENDENTE),
      (CLI, "O plexo que ela forma é fonte de sangramento na prostatectomia radical. A ligadura dele no início da cirurgia reduziu muito a perda de sangue.", "prostRad dvc"))
ficha("esfincter_anal_m", "Esfíncter externo do ânus", "Musculus sphincter ani externus", "External anal sphincter", "musculos", "#a8484a",
      (FUN, EA_FUN, "traumaAn"), (VAS, EA_VAS, "canalA"), (INE, EA_INE, "trianA pudendo"),
      (CLI, "A lesão do nervo retal inferior pode causar incontinência fecal.", "pudendo"))
ficha("levantador_anus_m", "Levantador do ânus", "Musculus levator ani", "Levator ani", "musculos", "#b4594f",
      (FUN, "Assoalho muscular da pelve. Sustenta os órgãos e participa da continência. A parte puborretal faz uma alça em volta da junção entre o reto e o canal anal.", "levant"),
      (VAS, "Ramos das artérias glútea inferior, vesical inferior e pudenda.", "levant"),
      (INE, "Principalmente S3 e S4, pelo nervo do levantador do ânus, com contribuição de S2 e do plexo coccígeo. A origem varia entre as pessoas.", "levant"),
      (CLI, "Na mulher, o parto vaginal pode lesar este músculo, e a lesão se associa a prolapso e incontinência.", "prolapso levant"))
ficha("pele_f", "Pele e parede do corpo", "Integumentum commune", "Skin and body wall", "pele", "#d9a184",
      (FUN, "Contorno do corpo. Serve de referência para localizar os órgãos por dentro.", "", NAO_APLICA),
      (VAS, PELE_VAS, "paredeA"), (INE, PELE_INE + "dos lábios maiores.", "paredeN"), PELE_CLI,
      (NOTA, RECORTE + "O acervo não traz a genitália externa feminina: clitóris, lábios e aberturas da uretra, da vagina e do ânus não aparecem. No corte, a textura e a espessura de cada parte são um desenho ilustrativo: o modelo traz só a superfície. A espessura real varia conforme o lugar e a pessoa.", ""))
ficha("ureter_f", "Ureter", "Ureter", "Ureter", "vizinhos", "#e2c04f",
      (FUN, UR_FUN + "Na mulher, passa por baixo da artéria uterina antes de entrar na bexiga.", "ureterA largo"), (VAS, UR_VAS, "ureterA"), (INE, UR_INE, "litiase"),
      (CLI, "Na cirurgia ginecológica, os pontos de maior risco de lesão são o ligamento suspensor do ovário, o cruzamento com a artéria uterina e a entrada na bexiga. " + UR_CLI, "uretGin litiase"), UR_NOTA)
ficha("uretra_f", "Uretra feminina", "Urethra feminina", "Female urethra", "vizinhos", "#efcf82",
      (FUN, "Leva a urina da bexiga para fora. Tem de 3 a 5 cm, conforme a fonte, e se abre atrás do clitóris e à frente da vagina.", "vulvaRm ituM"),
      (VAS, "Artéria vaginal, principal, com contribuição da vesical inferior.", "esfU"),
      (INE, "O esfíncter externo é controlado pelo nervo pudendo (S2 a S4).", "esfU"),
      (CLI, "Por ser curta, facilita a chegada de bactérias à bexiga, um dos motivos de a infecção urinária ser mais comum na mulher.", "ituM"),
      (NOTA, "O acervo não traz a uretra. Ela foi modelada para este atlas, do colo da bexiga à pele, com 4,5 cm.", ""))
ficha("canal_anal_f", "Canal anal", "Canalis analis", "Anal canal", "vizinhos", "#a9705f",
      (FUN, "Trecho final do intestino, do reto até a pele. As fontes dão de 2 a 4 cm, conforme o limite usado.", "canalA"),
      (VAS, "Artéria retal superior, da mesentérica inferior; retal média, da ilíaca interna; e retal inferior, da pudenda interna.", "canalA reto"),
      (INE, "Abaixo da linha pectínea, ramos do nervo pudendo, com sensibilidade para dor e toque.", "canalA"),
      (CLI, "A lesão obstétrica de quarto grau atravessa o esfíncter e chega à mucosa.", "lacera"),
      (NOTA, "O acervo não traz o canal anal feminino. Ele foi modelado para este atlas, do reto à pele.", ""))
ficha("esfincter_anal_f", "Esfíncter externo do ânus", "Musculus sphincter ani externus", "External anal sphincter", "musculos", "#a8484a",
      (FUN, EA_FUN, "traumaAn"), (VAS, EA_VAS, "canalA"), (INE, EA_INE, "trianA pudendo"),
      (CLI, "Pode romper no parto vaginal: as lesões de terceiro e quarto graus ocorrem em cerca de 4% a 11% dos partos vaginais nos Estados Unidos e podem causar incontinência.", "lacera traumaAn"),
      (NOTA, "O acervo não traz músculos da pelve feminina. Este foi modelado para este atlas, como um anel simples. O levantador do ânus falta no corpo feminino.", ""))
ficha("veia_uterina", "Veia uterina", "Vena uterina", "Uterine vein", "vasos", "#4f74c9",
      (FUN, "Drena o plexo venoso do útero para a veia ilíaca interna. Acompanha a artéria uterina dentro do ligamento cardinal.", "veiaP genF"),
      VEIA, (INE, "Falta fonte que descreva as fibras próprias desta veia.", "", PENDENTE),
      (CLI, "A veia uterina profunda é ponto de atenção para sangramento na histerectomia radical.", "wertheim"),
      (NOTA, "Só o trecho próximo ao útero está representado.", ""))
ficha("ligamento_suspensor", "Ligamento suspensor do ovário", "Ligamentum suspensorium ovarii", "Suspensory ligament of ovary", "vasos", "#dcc3a4",
      (FUN, "Prende o ovário à parede lateral da pelve e leva até ele os vasos e nervos ovarianos. Também se chama ligamento infundibulopélvico.", "largo ovario"),
      (VAS, "Conduz a artéria e a veia ovarianas.", "largo ovario"),
      (INE, "Tem muitos nervos em volta dos vasos. Falta fonte que diga quais são as fibras próprias do ligamento.", "ipAlto", PENDENTE),
      (CLI, "O ureter passa perto dele. É um dos pontos de maior risco de lesão do ureter na retirada do ovário.", "uretGin ureter"))

O, D, Q = "O que é", "Dimensão", "Quando"
C = "celulas"
ficha("sp_acrossomo", "Acrossomo", "Acrosoma", "Acrosome", C, "#f0b45a",
      (O, "Vesícula derivada do complexo de Golgi que cobre a parte anterior da cabeça. Guarda enzimas liberadas na reação acrossômica, que ajudam a atravessar a corona radiata e a zona pelúcida.", "fecund albSp"),
      (D, "Cobre de 40% a 70% da cabeça.", "morfoSp"),
      (CLI, "O tamanho do acrossomo é um dos critérios da avaliação morfológica no espermograma.", "morfoSp"))
ficha("sp_cabeca", "Cabeça do espermatozoide", "Caput spermatozoi", "Sperm head", C, "#7fb4d8",
      (O, "Contém o núcleo haploide, com o DNA paterno.", "albSp fecund"),
      (D, "Oval, com 4 a 5 µm de comprimento e 2,5 a 3,5 µm de largura.", "morfoSp"),
      (CLI, "A relação entre comprimento e largura normal fica entre 1,5 e 1,75.", "morfoSp"))
ficha("sp_intermediaria", "Peça intermediária", "Pars intermedia", "Midpiece", C, "#e5806a",
      (O, "Concentra as mitocôndrias, que fornecem energia para o flagelo.", "albSp"),
      (D, "Menos de 1 µm de largura e cerca de uma vez e meia o comprimento da cabeça. Uma revisão dá de 3,5 a 5 µm de comprimento.", "morfoSp flagelo"))
ficha("sp_cauda", "Cauda (flagelo)", "Flagellum", "Tail (flagellum)", C, "#a9cfe6",
      (O, "Flagelo que move o espermatozoide. O axonema tem dois microtúbulos centrais e nove pares ao redor (9 + 2).", "albSp"),
      (D, "As fontes divergem. Uma dá cerca de 45 µm para a cauda. Outra dá de 44 a 50 µm só para a peça principal, que vem depois da peça intermediária.", "morfoSp flagelo"),
      (NOTA, "No aplicativo, a cauda foi encurtada para caber na tela.", ""))
ficha("ov_corona", "Corona radiata", "Corona radiata", "Corona radiata", C, "#f2c879",
      (O, "Camada mais interna das células do cumulus. Fica em contato direto com o ovócito por projeções que atravessam a zona pelúcida.", "cumulus"),
      (D, "Com a retomada da meiose, essas projeções se recolhem.", "ovDialogo"),
      (NOTA, "Parte das células foi retirada da frente para mostrar o interior. As projeções não foram desenhadas.", ""))
ficha("ov_zona", "Zona pelúcida", "Zona pellucida", "Zona pellucida", C, "#bfe6ee",
      (O, "Camada protetora que envolve o ovócito e o embrião inicial. É onde o espermatozoide se liga de forma específica para a espécie.", "albEgg albFec"),
      (CLI, "Depois da entrada de um espermatozoide, a reação cortical muda a zona pelúcida e ajuda a bloquear a entrada de outros. O blastocisto precisa sair dela para se implantar.", "fecund sem1"))
ficha("ov_citoplasma", "Ovócito secundário", "Ovocytus secundarius", "Secondary oocyte", C, "#f3b6a0",
      (O, "É a célula liberada na ovulação, parada em metáfase da segunda divisão meiótica. Só conclui a meiose se for fecundada. No uso comum já é chamada de óvulo. No uso rigoroso, óvulo é o nome depois dessa etapa.", "albEgg gametoF fisioF"),
      (D, "Cerca de 0,1 mm de diâmetro.", "albEgg"),
      (CLI, "A maioria das aneuploidias nasce na meiose feminina e fica mais comum com o avanço da idade materna.", "aneu"))
ficha("ov_fuso", "Fuso da metáfase II", "Fusus divisionis", "Metaphase II spindle", C, "#9b7fd1",
      (O, "Microtúbulos com os cromossomos alinhados, à espera da fecundação.", "albEgg cumulus"),
      (CLI, "A perda de coesão entre as cromátides com a idade materna é um mecanismo provável do aumento de aneuploidias.", "coesao"))
ficha("ov_perivitelino", "Espaço perivitelino", "Spatium perivitellinum", "Perivitelline space", C, "#9fd8d0",
      (O, "Vão entre a zona pelúcida e a membrana do ovócito. Forma-se na maturação, quando o ovócito encolhe um pouco e as projeções das células do cumulus se recolhem.", "ovDialogo"),
      (FUN, "Recebe o conteúdo dos grânulos corticais logo depois da fecundação.", "ovMiv"),
      (NOTA, "Foi desenhado mais largo, para dar lugar ao corpúsculo polar.", ""))
ficha("ov_oolema", "Membrana do ovócito (oolema)", "Oolemma", "Oolemma", C, "#ffd0b0",
      (O, "Membrana plasmática do ovócito, coberta de microvilosidades.", "ovMiv ovUltra"),
      (FUN, "É com ela que a membrana do espermatozoide se funde na fecundação.", "albFec"),
      (NOTA, "A espessura foi aumentada para aparecer.", ""))
ficha("ov_microvilos", "Microvilosidades", "Microvilli", "Microvilli", C, "#ffc3a6",
      (O, "Projeções finas da membrana do ovócito para o espaço perivitelino.", "ovMiv"),
      (D, "Um estudo contou em média 15 a 16 a cada 10 µm do contorno da célula, medido em corte. Eram ovócitos maturados e vitrificados em laboratório. Em ovócitos humanos, elas aparecem também sobre o fuso.", "ovVit ovUltra"),
      (CLI, "Os autores desse estudo ligam a distribuição inadequada das microvilosidades a falhas de fecundação, mas não mediram esse desfecho.", "ovVit"))
ficha("ov_granulos", "Grânulos corticais", "Granula corticalia", "Cortical granules", C, "#6b2f5c",
      (O, "Vesículas densas, enfileiradas logo abaixo da membrana do ovócito.", "ovMiv ovUltra"),
      (D, "De 0,3 a 0,4 µm de diâmetro.", "ovUltra"),
      (FUN, "Na fecundação, liberam o conteúdo no espaço perivitelino. Isso muda a zona pelúcida e bloqueia a entrada de outros espermatozoides.", "ovMiv"))
ficha("ov_mitocondrias", "Mitocôndrias do ovócito", "Mitochondria", "Oocyte mitochondria", C, "#f07f5f",
      (O, "São redondas ou ovais, com poucas cristas, em arco ou transversais. Ficam espalhadas pelo citoplasma, menos na área do fuso.", "ovMiv ovUltra"),
      (D, "De 0,3 a 0,7 µm, com diâmetro médio perto de 0,45 µm, medidos em corte.", "ovUltra"),
      (FUN, "Produzem ATP por fosforilação oxidativa e participam do equilíbrio do cálcio. Nos mamíferos, o ovócito aproveita pouco a glicose: as células do cumulus a transformam em piruvato e lactato, que ele usa. As revisões divergem sobre o peso de cada via no ATP do ovócito.", "ovMetab ovMito"),
      (CLI, "Falhas das mitocôndrias se associam a alterações do fuso meiótico.", "ovMito"),
      (NOTA, "O tamanho segue a escala da célula. A quantidade foi reduzida.", ""))
ficha("ov_reticulo", "Retículo endoplasmático liso", "Reticulum endoplasmicum nongranulosum", "Smooth endoplasmic reticulum", C, "#86a4e6",
      (O, "Aparece em novelos de túbulos e em vesículas, com mitocôndrias em volta. Os novelos maiores são comuns na periferia do ovócito maduro.", "ovUltra ovMiv"),
      (D, "Os conjuntos menores têm perto de 1,8 µm, e os maiores, perto de 2,8 µm.", "ovUltra"),
      (FUN, "É a principal reserva de cálcio da célula. Com as mitocôndrias, pode regular o cálcio e o ATP na fecundação.", "ovUltra ovMiv"),
      (NOTA, "Os túbulos foram engrossados para aparecer.", ""))
ficha("fu_microtubulos", "Microtúbulos do fuso", "Microtubuli fusi", "Spindle microtubules", C, "#cbb8ff",
      (O, "Feixes frouxos em forma de barril, perto da membrana e perpendiculares a ela.", "ovFuso ovUltra"),
      (D, "No ovócito humano não há centríolos nos polos do fuso.", "ovUltra ovFuso"),
      (CLI, "Para comparação, na primeira divisão da meiose, que vem antes desta, o fuso humano leva perto de 16 horas para se montar e é instável. Isso favorece erros na separação dos cromossomos.", "ovFuso"),
      (NOTA, "Cada tubo desenhado representa um feixe de microtúbulos.", ""))
ficha("fu_cromossomos", "Cromossomos em metáfase II", "Chromosomata", "Metaphase II chromosomes", C, "#7a4fd0",
      (O, "Cada um tem duas cromátides-irmãs unidas. Ficam alinhados na placa, no meio do fuso.", "ovUltra"),
      (D, "São 23 cromossomos no ovócito secundário.", "gametoF"),
      (CLI, "A perda de coesão entre as cromátides com a idade materna é um mecanismo provável do aumento de aneuploidias.", "coesao"),
      (NOTA, "Os tamanhos são ilustrativos e não identificam cada cromossomo.", ""))
ficha("fu_cinetocoros", "Cinetocoros", "Kinetochori", "Kinetochores", C, "#ffd166",
      (O, "Pontos dos cromossomos em que os microtúbulos do fuso se prendem.", "ovFuso"),
      (CLI, "Para comparação, na primeira divisão da meiose, que vem antes desta, um estudo fixou ovócitos humanos perto da anáfase. Cerca de 20% dos cinetocoros seguiam presos aos dois polos do fuso, o que favorece erros de separação.", "ovFuso"),
      (NOTA, "Foram aumentados para aparecer.", ""))
ficha("ov_polar1", "Primeiro corpúsculo polar", "Corpusculum polare primum", "First polar body", C, "#e79a8c",
      (O, "Célula pequena formada quando o ovócito conclui a primeira divisão meiótica. Não tem função reprodutiva e degenera.", "albEgg gametoF"),
      (CLI, "Sua análise já foi usada para rastrear aneuploidias, mas um corpúsculo normal não garante um ovócito normal.", "aneu"))
ficha("fe_espermatozoides", "Espermatozoides na zona pelúcida", "Spermatozoa", "Spermatozoa at the zona", C, "#8fc1e3",
      (O, "Já capacitados no trato feminino, eles se ligam à zona pelúcida e sofrem a reação acrossômica.", "fecund albFec"),
      (NOTA, "Espermatozoides aumentados em relação ao ovócito, para serem vistos.", ""))
ficha("fe_penetra", "Espermatozoide fecundante", "Spermatozoon", "Fertilizing sperm", C, "#3ee6a8",
      (O, "Atravessa a zona pelúcida e se funde à membrana do ovócito. A entrada eleva o cálcio e dispara a reação cortical.", "fecund albFec"),
      (CLI, "A reação cortical é o bloqueio mais duradouro contra a entrada de outro espermatozoide.", "albFec"))
ficha("zi_celula", "Zigoto (óvulo fecundado)", "Zygota", "Zygote", C, "#f3b6a0",
      (O, "Célula diploide única, resultado da união dos gametas. A primeira divisão começa depois que os dois pronúcleos se aproximam.", "sem1 albFec"),
      (Q, "Dia 1 após a fecundação.", "sem1"))
ficha("zi_pronucleos", "Pronúcleos", "Pronuclei", "Pronuclei", C, "#8f7fd6",
      (O, "Um vem do ovócito e outro do espermatozoide, cada um com metade dos cromossomos.", "albFec"),
      (CLI, "Na fertilização in vitro, a simetria dos pronúcleos entra na avaliação do zigoto.", "consenso"))
ficha("zi_polares", "Corpúsculos polares", "Corpuscula polaria", "Polar bodies", C, "#e79a8c",
      (O, "São dois no zigoto. O segundo é liberado quando a fecundação faz o ovócito concluir a meiose.", "albEgg gametoF"))
ficha("cl_blastomeros", "Blastômeros", "Blastomeri", "Blastomeres", C, "#f0a893",
      (O, "Células formadas pelas divisões mitóticas sucessivas do zigoto (clivagem), enquanto ele segue pela tuba.", "sem1"),
      (Q, "Na fertilização in vitro, a observação é feita por volta de 44 h (dia 2) e 68 h (dia 3) depois da inseminação. São marcos de laboratório.", "consenso"),
      (CLI, "No laboratório, no dia 3, oito células de tamanho igual, com um núcleo cada e menos de 10% de fragmentação, são consideradas o ideal.", "consenso"))
ficha("mo_celulas", "Mórula", "Morula", "Morula", C, "#ee9f88",
      (O, "Massa compacta de células, ainda dentro da zona pelúcida.", "sem1"),
      (Q, "A contagem varia entre as fontes: de 12 a 32 células. A chegada à cavidade uterina também varia entre as fontes: do segundo ao quarto dia.", "sem1 placenta"))
ficha("bl_trofoblasto", "Trofoblasto", "Trophoblastus", "Trophoblast (trophectoderm)", C, "#8cc7c9",
      (O, "Camada externa de células do blastocisto. Dá origem ao citotrofoblasto e ao sinciciotrofoblasto.", "sem1 placenta"),
      (CLI, "É um dos três critérios da avaliação do blastocisto, com a expansão e a massa celular interna.", "consenso"))
ficha("bl_embrioblasto", "Embrioblasto (massa celular interna)", "Embryoblastus", "Inner cell mass", C, "#f08f72",
      (O, "Grupo de células reunido em um dos polos, que dará origem ao embrião. O lado em que ele fica é o polo embrionário.", "sem1 implH"))
ficha("bl_cavidade", "Blastocele", "Blastocoelia", "Blastocoel", C, "#cfeaf2",
      (O, "Cavidade cheia de líquido, bombeado para dentro pelas células externas.", "sem1"),
      (Q, "Por volta do quinto dia, com 50 a 150 células.", "sem1"),
      (NOTA, "A frente do blastocisto foi aberta para mostrar o interior.", ""))
ficha("im_endometrio", "Endométrio", "Endometrium", "Endometrium", C, "#d9837e",
      (O, "Mucosa do útero, com glândulas e artérias espirais, que recebe o blastocisto.", "utero receptiv"),
      (Q, "A implantação começa por volta de 6 a 7 dias após a fecundação.", "sem1 receptiv"),
      (CLI, "Quando a implantação ocorre fora da cavidade uterina, a gestação é ectópica.", "ectopica"))
ficha("im_sincicio", "Sinciciotrofoblasto", "Syncytiotrophoblastus", "Syncytiotrophoblast", C, "#b0567f",
      (O, "Camada externa, de células fundidas. Libera enzimas que abrem caminho no endométrio.", "sem2 placenta"),
      (CLI, "Produz a gonadotrofina coriônica humana (hCG), que mantém o corpo lúteo e a progesterona. É o hormônio dosado no teste de gravidez.", "hcg sem2"))
ficha("im_cito", "Citotrofoblasto", "Cytotrophoblastus", "Cytotrophoblast", C, "#8cc7c9",
      (O, "Camada interna, de células individuais, que se multiplica e alimenta o sinciciotrofoblasto.", "sem2 placenta"))
ficha("im_embrioblasto", "Embrioblasto no polo embrionário", "Embryoblastus", "Inner cell mass at the embryonic pole", C, "#f08f72",
      (O, "O blastocisto se prende ao endométrio pelo polo embrionário, o lado em que está o embrioblasto.", "implH placenta"))

# o que aparece no zoom, dentro do espermatozoide
ficha("nv_membrana", "Membrana plasmática", "Membrana cellularis", "Plasma membrane", C, "#bfe6ee",
      (O, "Envolve o flagelo por fora, na peça intermediária e na peça principal.", "flagelo"),
      (NOTA, "Abre quando você chega perto, para mostrar o interior.", ""))
ficha("mp_mitocondrias", "Bainha mitocondrial", "Vagina mitochondrialis", "Mitochondrial sheath", C, "#ee8f78",
      (O, "Mitocôndrias alongadas, enroladas em hélice em volta das fibras densas externas.", "flagelo ultraSp"),
      (D, "Uma revisão descreve quatro hélices de 11 a 15 voltas, com duas mitocôndrias por volta em média. Outro estudo estima de 10 a 12 voltas no espermatozoide humano.", "flagelo ultraSp"),
      (FUN, "Produz ATP pela fosforilação oxidativa. Ainda se discute se ela é a principal fonte de energia do movimento ou se é a glicólise, na bainha fibrosa.", "flagelo"),
      (CLI, "Amostras com astenozoospermia têm mais defeitos nas mitocôndrias, nas fibras densas e no axonema.", "ultraSp"),
      (NOTA, "Foram desenhadas 72 mitocôndrias, em quatro hélices de nove voltas. O interior não mostra DNA mitocondrial, porque um estudo de 2023 não o encontrou íntegro no espermatozoide humano.", "dnaSp"))
ficha("mp_fibras", "Fibras densas externas", "Fibrae densae externae", "Outer dense fibers", C, "#d9a15c",
      (O, "Nove fibras, uma por fora de cada par de microtúbulos do axonema. Vão da peça intermediária à peça principal.", "flagelo"),
      (D, "Na peça principal, as fibras 3 e 8 dão lugar às colunas da bainha fibrosa.", "flagCli flagelo"),
      (CLI, "Proteínas dessas fibras costumam estar reduzidas em amostras com astenozoospermia.", "flagelo"))
ficha("mp_axonema", "Axonema", "Axonema", "Axoneme", C, "#5fb7d6",
      (O, "Eixo do flagelo, presente em toda a extensão da cauda. Tem nove pares de microtúbulos em volta de dois microtúbulos centrais (9 + 2).", "flagelo albSp"),
      (NOTA, "Os braços e os raios do axonema aparecem no corte da peça principal da cauda.", ""))
ficha("mp_anulo", "Ânulo", "Annulus", "Annulus (Jensen's ring)", C, "#7f8fd0",
      (O, "Anel de septinas no fim da bainha mitocondrial. Separa a peça intermediária da peça principal.", "flagelo"),
      (CLI, "Na displasia da bainha fibrosa, o ânulo costuma estar ausente, e a bainha invade a peça intermediária.", "flagelo"))
ficha("ax_pares", "Pares de microtúbulos", "Microtubuli peripherici", "Peripheral doublets", C, "#5fb7d6",
      (O, "Nove pares, cada um com um microtúbulo A, completo, e um microtúbulo B, incompleto, preso a ele.", "flagelo albSp"),
      (FUN, "O deslizamento de um par sobre o vizinho curva a cauda.", "flagelo albSp"),
      (NOTA, "As pontes de nexina entre os pares não foram desenhadas.", ""))
ficha("ax_centrais", "Par central", "Microtubuli centrales", "Central pair", C, "#f0c45c",
      (O, "Dois microtúbulos completos no centro do axonema, envolvidos por uma bainha fibrilar fina.", "flagelo"),
      (FUN, "Com os raios, participa da regulação dos braços de dineína.", "flagelo"),
      (NOTA, "A bainha fibrilar não foi desenhada.", ""))
ficha("ax_dineina", "Braços de dineína", "Brachia dyneini", "Dynein arms", C, "#d2558f",
      (O, "Duas fileiras de proteínas motoras, a externa e a interna, presas ao microtúbulo A.", "flagelo"),
      (FUN, "Gastam ATP para puxar o microtúbulo B do par vizinho. É esse deslizamento que move a cauda.", "flagelo"),
      (CLI, "Na discinesia ciliar primária, a falta desses braços costuma deixar os espermatozoides imóveis e causar infertilidade. O quadro varia com o gene afetado.", "dcp dcpM"),
      (NOTA, "As duas fileiras foram desenhadas com o mesmo espaçamento. No axonema real, ele é diferente em cada uma.", ""))
ficha("ax_raios", "Raios do axonema", "Radii axonematis", "Radial spokes", C, "#b9d8c4",
      (O, "Hastes em forma de T que saem do microtúbulo A em direção ao par central.", "flagelo"),
      (FUN, "Podem transmitir sinais entre o par central e os braços de dineína.", "flagelo"))
ficha("ax_bainha", "Bainha fibrosa", "Vagina fibrosa", "Fibrous sheath", C, "#8aa3c9",
      (O, "Duas colunas ao longo da cauda, ligadas por costelas em meia-volta. Substitui a bainha mitocondrial na peça principal.", "flagelo flagCli"),
      (FUN, "Ancora as enzimas da glicólise, que fornecem energia para o movimento.", "flagelo"),
      (CLI, "Na displasia da bainha fibrosa, ela é espessa e desorganizada. Alterações da bainha se associam a falta de motilidade e infertilidade.", "flagelo"))
ficha("mi_externa", "Membrana externa", "Membrana mitochondrialis externa", "Outer membrane", C, "#e07d6a",
      (O, "Uma das duas membranas da mitocôndria. Separa a organela do citosol.", "albMito coopMito"),
      (NOTA, "Desenho esquemático, aberto ao meio, com o interior simplificado.", ""))
ficha("mi_espaco", "Espaço intermembranas", "Spatium intermembranosum", "Intermembrane space", C, "#8d4650",
      (O, "Vão estreito entre a membrana externa e a interna. Continua dentro das cristas.", "albMito"),
      (FUN, "Recebe os prótons bombeados para fora da matriz. A volta deles move a ATP sintase.", "albMito oxfos"))
ficha("mi_interna", "Membrana interna", "Membrana mitochondrialis interna", "Inner membrane", C, "#f0b27c",
      (O, "Envolve a matriz. É impermeável à maioria dos íons e das moléculas pequenas.", "coopMito albMito"),
      (FUN, "Abriga a cadeia respiratória e a ATP sintase.", "albMito oxfos"))
ficha("mi_cristas", "Cristas mitocondriais", "Cristae mitochondriales", "Cristae", C, "#f0b27c",
      (O, "Dobras da membrana interna que entram na matriz.", "coopMito"),
      (FUN, "Aumentam a área da membrana em que o ATP é produzido.", "albMito coopMito"))
ficha("mi_atp", "ATP sintase", "ATP synthasis", "ATP synthase", C, "#3fc7a0",
      (O, "Enzima presa à membrana interna, com a cabeça voltada para a matriz.", "albMito"),
      (FUN, "Usa a passagem de prótons para a matriz para produzir ATP, mais de 100 moléculas por segundo.", "albMito"),
      (NOTA, "Foi desenhada maior do que seria nesta escala.", ""))
ficha("mi_matriz", "Matriz mitocondrial", "Matrix mitochondrialis", "Mitochondrial matrix", C, "#ffe2c8",
      (O, "Espaço interno da mitocôndria. Em geral, contém DNA mitocondrial, ribossomos e enzimas.", "oxfos coopMito"),
      (FUN, "Onde ocorre o ciclo do ácido cítrico.", "albMito oxfos"))
ficha("mi_dna", "DNA mitocondrial", "DNA mitochondriale", "Mitochondrial DNA", C, "#8f7fe6",
      (O, "DNA circular próprio da mitocôndria, separado do DNA do núcleo.", "coopMito"),
      (CLI, "A herança é materna. Um estudo de 2023 não encontrou DNA mitocondrial íntegro no espermatozoide humano. As mitocôndrias dele entram no ovócito, mas são eliminadas no embrião.", "dnaSp mitoHer"))

ficha("tu_albuginea", "Túnica albugínea", "Tunica albuginea", "Tunica albuginea", C, "#e4dccd",
      (O, "Cápsula branca e resistente, de tecido conjuntivo, que envolve o testículo e manda septos para dentro.", "seer"))
ficha("tu_septos", "Septos e lóbulos", "Septula testis", "Septa and lobules", C, "#c9b79a",
      (O, "Os septos saem da cápsula e dividem o testículo em cerca de 250 lóbulos.", "seer"),
      (NOTA, "Foram desenhados poucos lóbulos, para o corte ficar legível.", ""))
ficha("tu_tubulos", "Túbulos seminíferos", "Tubuli seminiferi", "Seminiferous tubules", C, "#d9807f",
      (O, "Cada lóbulo tem de um a quatro túbulos muito enrolados. Eles se juntam num trecho reto, que leva à rede testicular.", "seer"),
      (FUN, "É onde os espermatozoides são produzidos.", "seer"),
      (NOTA, "Desenhados mais grossos e em menor número do que são.", ""))
ficha("tu_rede", "Rede testicular", "Rete testis", "Rete testis", C, "#b96f8e",
      (O, "Rede de canais que recebe os túbulos e leva aos dúctulos eferentes.", "seer eferE"))
ficha("tu_eferentes", "Dúctulos eferentes", "Ductuli efferentes testis", "Efferent ductules", C, "#e0b052",
      (O, "Canais curtos que saem do testículo e formam a maior parte da cabeça do epidídimo.", "seer eferE"))
ficha("od_albuginea", "Túnica albugínea do ovário", "Tunica albuginea ovarii", "Tunica albuginea of ovary", C, "#e4d9cc",
      (O, "Camada de tecido conjuntivo na superfície do ovário, logo acima do córtex.", "hOvario"))
ficha("od_cortex", "Córtex do ovário", "Cortex ovarii", "Ovarian cortex", C, "#e8b7a4",
      (O, "Parte de fora do ovário, onde ficam os folículos.", "hOvario"))
ficha("od_medula", "Medula do ovário", "Medulla ovarii", "Ovarian medulla", C, "#cf7f7f",
      (O, "Parte central do ovário, com os vasos.", "hOvario"))
ficha("od_crescimento", "Folículos em crescimento", "Folliculi ovarici crescentes", "Growing follicles", C, "#e6a98e",
      (O, "O folículo ganha camadas de células em volta do ovócito e, depois, uma cavidade com líquido.", "folEst leeds"),
      (NOTA, "Desenhados muito aumentados e em pequeno número.", ""))
ficha("od_maduro", "Folículo maduro", "Folliculus ovaricus tertiarius", "Mature (Graafian) follicle", C, "#e79c8c",
      (O, "Folículo com uma grande cavidade e o ovócito preso à parede pelo cumulus.", "leeds"),
      (Q, "Um folículo dominante é escolhido, e a cavidade dele cresce depressa antes da ovulação.", "folEst"))
ficha("od_luteo", "Corpo lúteo", "Corpus luteum", "Corpus luteum", C, "#eab945",
      (O, "Depois da ovulação, o folículo vazio vira o corpo lúteo, com as células da granulosa e da teca transformadas.", "folEst"),
      (NOTA, "Aparece junto do folículo maduro para comparação. No ciclo, vem depois dele.", ""))
ficha("tb_pregas", "Pregas da mucosa da tuba", "Plicae tubariae", "Mucosal folds of uterine tube", C, "#e77f85",
      (O, "Dobras da mucosa que correm ao longo da tuba. São muito desenvolvidas na ampola e no infundíbulo, e poucas no istmo.", "hTuba hTubaS"),
      (FUN, "Aproximam do ovócito as células com cílios, que o movem para o lado do útero.", "hTubaS tubaR"),
      (NOTA, "Desenhadas maiores e em menor número do que são.", ""))
ficha("tb_serosa", "Serosa da tuba", "Tunica serosa tubae uterinae", "Serosa of uterine tube", C, "#f0cfc0",
      (O, "Camada de fora, do peritônio: a tuba corre dentro da borda de cima do ligamento largo.", "hTubaP largo"))
ficha("tb_longitudinal", "Músculo longitudinal da tuba", "Stratum longitudinale", "Longitudinal muscle of uterine tube", C, "#c9616a",
      (O, "Camada externa de músculo liso, fina e esparsa. No corte de través, as fibras aparecem como pontos.", "hTubaP"))
ficha("tb_circular", "Músculo circular da tuba", "Stratum circulare", "Circular muscle of uterine tube", C, "#b9525a",
      (O, "Camada interna de músculo liso, a maior parte do músculo da tuba. A parede é fina na ampola e mais grossa no istmo.", "hTubaP hTuba"))
ficha("tb_lamina", "Lâmina própria da tuba", "Lamina propria", "Lamina propria of uterine tube", C, "#f0c3b0",
      (O, "Tecido conjuntivo rico em vasos, no miolo de cada prega.", "hTuba hTubaP"))
ficha("tb_epitelio", "Epitélio da tuba", "Epithelium tubae uterinae", "Epithelium of uterine tube", C, "#f08a94",
      (O, "Uma só camada de células em coluna, ciliadas e secretoras, que forra as pregas.", "hTubaS hTubaP"),
      (NOTA, "As células foram desenhadas muito maiores do que são. O desenho mostra a ampola; no istmo as pregas são poucas.", ""))
ficha("te_ciliada", "Células ciliadas da tuba", "Epitheliocyti ciliati", "Ciliated cells of uterine tube", C, "#f2a0a0",
      (O, "Células em coluna com cílios móveis no alto. São mais comuns perto do ovário.", "hTuba hTubaP"),
      (FUN, "O batimento dos cílios leva o ovócito para o lado do útero. Uma fonte o considera mais importante que a contração do músculo.", "hTubaS"),
      (Q, "Numa referência, são 20 a 30% das células do epitélio.", "hTubaP"),
      (NOTA, "Cada célula foi desenhada com poucos cílios, mais grossos do que são. A velocidade do batimento é ilustrativa.", ""))
ficha("te_secretora", "Células secretoras da tuba", "Epitheliocyti secretorii", "Secretory cells of uterine tube", C, "#f3bf72",
      (O, "Células sem cílios, que produzem o líquido da tuba. Algumas fontes as chamam de células em cavilha (peg cells).", "hTuba hTubaP"),
      (Q, "Numa referência, são 55 a 60% das células do epitélio. Ficam mais salientes perto da ovulação.", "hTubaP hTuba"))
ficha("te_intercalar", "Células intercalares da tuba", "", "Intercalated cells of uterine tube", C, "#a97fb4",
      (O, "Células estreitas entre as outras, a menor parte do epitélio. Podem ser uma variação das secretoras: as fontes não concordam.", "hTubaP"))
ficha("te_lamina", "Lâmina própria da prega", "Lamina propria", "Lamina propria of mucosal fold", C, "#eeb7a6",
      (O, "Tecido frouxo logo abaixo do epitélio, com células alongadas e esparsas entre as fibras.", "hTubaP"))
ficha("te_vasos", "Vasos da lâmina própria", "Vasa sanguinea", "Blood vessels of lamina propria", C, "#d2323b",
      (O, "Vasos pequenos, numerosos nesta camada. Aparecem cortados, com as hemácias dentro.", "hTuba"))
ficha("ut_perimetrio", "Perimétrio", "Perimetrium", "Perimetrium", C, "#f3d2c6",
      (O, "Camada de fora: o peritônio que cobre o útero.", "hCiclo hUteroS"))
ficha("ut_miometrio", "Miométrio", "Myometrium", "Myometrium", C, "#b9555a",
      (O, "A camada mais grossa: feixes de músculo liso entrelaçados em várias direções, com as artérias arqueadas e radiais.", "hUteroS utero"),
      (FUN, "Contrai no parto.", "uteroF"))
ficha("ut_endometrio", "Endométrio (no corte do útero)", "Endometrium", "Endometrium, in section", C, "#e27f83",
      (O, "Mucosa que forra a cavidade. Tem uma camada basal, fina, e uma camada funcional, mais grossa.", "uteroF hCiclo"),
      (FUN, "A camada funcional engrossa a cada ciclo e se desprende na menstruação. É onde o blastocisto se implanta.", "hCiclo sem1"))
ficha("ut_cavidade", "Cavidade do útero", "Cavitas uteri", "Uterine cavity", C, "#c9505f",
      (O, "Espaço forrado pelo endométrio. Liga-se às tubas, em cima, e ao canal do colo, embaixo.", "utero genF"),
      (NOTA, "Desenhada mais aberta do que é, para mostrar a parede de trás. Os pontos são as bocas das glândulas.", ""))
ficha("en_epitelio", "Epitélio da superfície do endométrio", "Epithelium superficiale", "Surface epithelium of endometrium", C, "#f4929f",
      (O, "Uma só camada de células em coluna, que se dobra para dentro e forma as glândulas.", "hUteroS"))
ficha("en_glandulas", "Glândulas do endométrio", "Glandulae uterinae", "Endometrial glands", C, "#f2849a",
      (O, "Tubos que descem da superfície até a camada basal. Depois da ovulação ficam em saca-rolhas e cheios de secreção.", "hUteroS hUteroL hEndS"),
      (Q, "O fundo das glândulas fica na camada basal e refaz o revestimento depois da menstruação.", "hCiclo"),
      (NOTA, "Desenhadas mais largas e em menor número do que são.", ""))
ficha("en_funcional", "Camada funcional do endométrio", "Stratum functionale", "Functional layer of endometrium", C, "#eeb0a6",
      (O, "A parte de cima e mais grossa. Responde aos hormônios do ciclo e se desprende na menstruação.", "hCiclo hUteroL"))
ficha("en_basal", "Camada basal do endométrio", "Stratum basale", "Basal layer of endometrium", C, "#d98a86",
      (O, "A parte de baixo, junto do músculo. Não se desprende na menstruação e refaz a camada funcional.", "hCiclo hUteroL"))
ficha("en_espirais", "Artérias espirais", "Arteriae spirales", "Spiral arteries", C, "#d92f39",
      (O, "Ramos enrolados das artérias radiais, que levam sangue à camada funcional.", "hCiclo utero"),
      (Q, "No fim do ciclo, sem gravidez, elas se contraem; a camada funcional fica sem sangue e se desprende.", "hUteroL"))
ficha("en_retas", "Artérias basais (retas)", "Arteriae basales", "Straight (basal) arteries", C, "#f0703f",
      (O, "Ramos curtos e retos que irrigam a camada basal. Por isso ela resiste à menstruação.", "hCiclo hUteroL"))
ficha("ee_ciliada", "Células ciliadas do endométrio", "Epitheliocyti ciliati", "Ciliated cells of endometrium", C, "#f2a0a0",
      (O, "Células em coluna com cílios, entre as secretoras. Existem na superfície e também nas glândulas.", "hUteroM endAtlas"),
      (NOTA, "A proporção entre ciliadas e secretoras é ilustrativa.", ""))
ficha("ee_secretora", "Células secretoras do endométrio", "Epitheliocyti secretorii", "Secretory cells of endometrium", C, "#f6b3a8",
      (O, "Células em coluna, sem cílios. Depois da ovulação as glândulas se enchem de glicogênio, mostrado aqui em grãos claros.", "hUteroM hUteroL"))
ficha("ee_secrecao", "Secreção da glândula", "", "Glandular secretion", C, "#ffd98a",
      (O, "Na fase depois da ovulação, a luz das glândulas fica larga e cheia de secreção.", "hEndS"))
ficha("ee_estroma", "Estroma do endométrio", "Stroma endometriale", "Endometrial stroma", C, "#eeb0a6",
      (O, "Tecido de sustentação entre as glândulas, com muitas células e vasos.", "hUteroS"),
      (Q, "Depois da ovulação, a progesterona faz as células do estroma crescerem e se transformarem em células deciduais.", "decid"),
      (NOTA, "As células cheias, em volta da artéria, representam essa mudança; as finas ainda não mudaram.", ""))
ficha("fo_teca", "Tecas interna e externa", "Theca folliculi", "Theca interna and externa", C, "#e3a48c",
      (O, "Camadas de células que se formam em volta do folículo, fora da granulosa.", "leeds folEst"),
      (FUN, "A teca interna responde ao hormônio LH e produz andrógenos.", "doisCel"))
ficha("fo_granulosa", "Células da granulosa", "Stratum granulosum", "Granulosa cells", C, "#d98ca6",
      (O, "Forram a parede do folículo, por dentro das tecas.", "leeds"),
      (FUN, "Sob o hormônio FSH, transformam os andrógenos da teca em estrogênio.", "doisCel"))
ficha("fo_antro", "Antro folicular", "Antrum folliculare", "Follicular antrum", C, "#f3dcae",
      (O, "A cavidade do folículo, cheia de líquido.", "leeds folEst"))
ficha("fo_cumulus", "Cumulus oophorus", "Cumulus oophorus", "Cumulus oophorus", C, "#f0bd6e",
      (O, "Monte de células da granulosa que envolve o ovócito. A camada mais interna é a corona radiata.", "leeds cumulus"))
ficha("fo_ovocito", "Ovócito no folículo", "Ovocytus", "Oocyte", C, "#f28d72",
      (O, "A célula germinativa feminina, envolvida pela zona pelúcida, dentro do folículo.", "cumulus ooc"))
ficha("ts_parede", "Células peritubulares", "Cellulae myoideae peritubulares", "Peritubular myoid cells", C, "#b5545c",
      (O, "Células contráteis, parecidas com as do músculo liso. No homem, formam várias camadas em volta do túbulo, com matriz extracelular entre elas.", "peritub peritubC"),
      (D, "O túbulo mede cerca de 180 µm de diâmetro. Num estudo com 43 homens de 50 a 74 anos, os valores foram de 151 a 221 µm.", "tubMed"),
      (FUN, "Transportam os espermatozoides e participam do ambiente que mantém as células-tronco.", "peritub"),
      (CLI, "Em homens com espermatogênese prejudicada, a parede do túbulo pode ficar fibrosa e acumular células do sistema imune.", "peritub peritubC"))
ficha("ts_sertoli", "Células de Sertoli", "Epitheliocyti sustentantes", "Sertoli cells", C, "#e2bf97",
      (O, "Vão da base do túbulo até a luz e envolvem as células germinativas.", "citoT"),
      (FUN, "Dão sustentação física, proteção imunológica e fatores de crescimento às células germinativas.", "citoT scos"),
      (CLI, "Na síndrome de células de Sertoli isoladas, o túbulo não tem células germinativas. O diagnóstico definitivo depende de biópsia. Uma revisão a encontra em 26 a 57% dos casos de azoospermia não obstrutiva.", "scos"),
      (NOTA, "Desenhadas como blocos em volta do túbulo, para o corte ficar legível. Os limites reais são muito mais irregulares.", ""))
ficha("ts_barreira", "Barreira hematotesticular", "", "Blood-testis barrier", C, "#f2d64b",
      (O, "Junções entre células de Sertoli vizinhas. Separam o compartimento da base, onde ficam as espermatogônias, do compartimento voltado para a luz.", "scoBar"),
      (FUN, "Cria dentro do túbulo o ambiente de que a espermatogênese precisa.", "scoBar"),
      (CLI, "Num estudo, homens com síndrome de células de Sertoli isoladas não tinham uma barreira funcional.", "scoBar"),
      (NOTA, "Foi desenhada muito mais espessa do que é.", ""))
ficha("ts_gonia", "Espermatogônias", "Spermatogonia", "Spermatogonia", C, "#cf5f8f",
      (O, "Células germinativas apoiadas na membrana basal ou perto dela. As do tipo A, escuras ou claras, são indiferenciadas. As do tipo B já iniciaram a diferenciação.", "sscH"),
      (FUN, "Dividem-se por mitose, mantêm a reserva e dão origem aos espermatócitos.", "sscH"),
      (Q, "Uma estimativa clássica calcula 64 dias para toda a espermatogênese. Fontes mais recentes citam 74 dias.", "espDur espRna"),
      (CLI, "Quimioterapia e radiação podem destruir a espermatogênese. No modelo clássico, as espermatogônias A escuras são a reserva que a recompõe, mas o papel delas ainda é discutido.", "sscH"),
      (NOTA, "Os tipos A e B não foram diferenciados no desenho.", ""))
ficha("ts_citos", "Espermatócitos primários", "Spermatocyti primarii", "Primary spermatocytes", C, "#8c74d8",
      (O, "Células que entraram na meiose. A primeira divisão forma os espermatócitos secundários, e a segunda, as espermátides redondas.", "sscH"),
      (CLI, "Na parada de maturação, a formação para antes do espermatozoide. Num estudo com 276 homens com azoospermia não obstrutiva, foi o padrão da biópsia em 29%.", "noa"),
      (NOTA, "Os espermatócitos secundários não foram desenhados.", ""))
ficha("ts_espermatides", "Espermátides", "Spermatidia", "Spermatids", C, "#58b4dc",
      (O, "Células que resultam da meiose. As redondas se alongam e se transformam em espermatozoides, sem nova divisão. Essa etapa é a espermiogênese.", "sscH espRna"),
      (Q, "Depois de uma marcação do DNA em testículo humano, as espermátides imaturas marcadas apareceram em 32 dias.", "espDur"),
      (NOTA, "As redondas estão no meio da parede, e as alongadas, junto à luz.", ""))
ficha("ts_espermatozoides", "Espermatozoides na luz do túbulo", "Spermatozoa", "Spermatozoa in the lumen", C, "#f3e2b0",
      (O, "Espermatozoides recém-formados, soltos na luz. Ainda passam pelo epidídimo, onde amadurecem e ganham motilidade.", "testis fisioM"),
      (NOTA, "Desenhados maiores do que seriam nesta escala, com a cauda encurtada.", ""))
ficha("ts_leydig", "Células de Leydig", "Endocrinocyti interstitiales", "Leydig cells", C, "#e6a13c",
      (O, "Ficam no tecido frouxo entre os túbulos. Cristais de Reinke são característicos das células de Leydig adultas humanas.", "citoT reinke"),
      (FUN, "Produzem testosterona.", "reinke"),
      (NOTA, "Os cristais de Reinke não foram desenhados.", ""))

FEM, MAS, ORI = "No feminino", "No masculino", "Origem no embrião"
ESQ = "Desenho esquemático. A forma e a posição entre as semanas foram simplificadas."
ficha("em_gonada", "Gônada (em formação)", "", "Developing gonad", C, "#f0c057",
      ("Onde fica", "Na parede de trás da cavidade abdominal, encostada no mesonefro, o rim provisório do embrião. São duas, uma de cada lado.", "insl crista"),
      (O, "Até cerca de seis semanas é igual nos dois sexos e pode seguir para testículo ou para ovário.", "amhD xxM"),
      (FEM, "Sem o gene SRY, a gônada segue para ovário. As células germinativas começam a meiose entre 11 e 12 semanas.", "xxM ooc"),
      (MAS, "O gene SRY age por volta da 7ª semana. As células de Sertoli formam cordões, e as de Leydig começam a produzir andrógenos entre a 8ª e a 9ª semana.", "amhD xxM"),
      (CLI, "O testículo desce em duas fases, até o escroto. Quando um ou os dois não chegam lá, é criptorquidia, encontrada em 1,6 a 9% dos meninos ao nascer.", "cripto"),
      (NOTA, "As semanas são contadas desde a fecundação. Pela última menstruação, somam-se cerca de duas. As fontes nem sempre dizem qual contagem usam. " + ESQ, "insl"))
ficha("em_mesonefro", "Túbulos mesonéfricos", "Tubuli mesonephrici", "Mesonephric tubules", C, "#7cc4c0",
      (O, "Pequenos túbulos em S, que se ligam ao ducto de Wolff.", "eferE"),
      (MAS, "Formam os ductos eferentes, que são a maior parte da cabeça do epidídimo.", "eferE"),
      (NOTA, "Desenhados em menor número. No feminino, somem junto com o ducto de Wolff. Não há fonte lida para a semana exata.", ""))
ficha("em_wolff", "Ducto de Wolff (mesonéfrico)", "Ductus mesonephricus", "Mesonephric (Wolffian) duct", C, "#5aa9e6",
      (O, "Forma-se nos dois sexos. Por volta do 24º dia já chega à cloaca.", "wolffR frtB"),
      (FEM, "Regride. Podem sobrar restos na parede da vagina.", "wolffR frtA"),
      (MAS, "A testosterona o mantém. Dá origem ao epidídimo, ao ducto deferente e à vesícula seminal.", "wolffR mrkh"),
      (CLI, "Na mulher, um resto obstruído pode formar o cisto do ducto de Gartner. No homem, o apêndice do epidídimo é outro resto, achado em 20 a 24% das autópsias, e pode sofrer torção.", "gartner apend"),
      (NOTA, ESQ, ""))
ficha("em_muller", "Ducto de Müller (paramesonéfrico)", "Ductus paramesonephricus", "Paramesonephric (Müllerian) duct", C, "#ee6f97",
      (O, "Surge nos dois sexos entre a 5ª e a 6ª semana, como uma dobra do revestimento da cavidade abdominal, e cresce para baixo até o seio urogenital.", "frtB"),
      (FEM, "As partes de cima viram as tubas uterinas. As de baixo se unem na linha média.", "frtB"),
      (MAS, "O hormônio antimülleriano, das células de Sertoli, o faz regredir antes da 10ª semana. Sobram o apêndice do testículo, em cima, e o utrículo prostático, embaixo.", "amhD apend prostF"),
      (CLI, "Mutação no gene desse hormônio ou no receptor causa a síndrome de persistência dos ductos de Müller. Na mulher, a síndrome de Mayer-Rokitansky-Küster-Hauser, em que os ductos faltam, ocorre em 1 a cada 4.500 nascidas.", "amhD mrkh"),
      (NOTA, ESQ, ""))
ficha("em_canal", "Canal uterovaginal", "Canalis uterovaginalis", "Uterovaginal canal", C, "#c8446f",
      (O, "Os dois ductos de Müller se unem na 8ª semana. O septo entre eles some quase todo na 9ª e deixa um canal único.", "frtA"),
      (FEM, "O contorno do corpo do útero já se reconhece entre a 9ª e a 10ª semana. A origem do revestimento da vagina é discutida: estudos recentes apontam o seio urogenital.", "frtA frtB"),
      (CLI, "Quando a união falha ou o septo permanece, surgem malformações do útero. O útero bicorno sugere que a união começa embaixo e sobe.", "frtB"),
      (NOTA, ESQ + " O septo interno não foi desenhado.", ""))
ficha("em_seio", "Seio urogenital", "Sinus urogenitalis", "Urogenital sinus", C, "#e2d5b8",
      (O, "Dá origem à bexiga e à uretra. Os ductos chegam a ele por trás.", "frtA prostF"),
      (FEM, "Seu epitélio cresce para cima na placa vaginal e, segundo estudos recentes, reveste a vagina.", "frtA"),
      (MAS, "Dele saem os brotos da próstata, por volta da 10ª semana.", "prostF"),
      (NOTA, ESQ, ""))
ficha("em_gubernaculo", "Gubernáculo", "Gubernaculum", "Gubernaculum", C, "#b9a3dc",
      (O, "Ligamento que prende a gônada à região inguinal.", "insl"),
      (FEM, "Não engrossa, porque falta o hormônio INSL3. O ovário fica no alto, perto do rim.", "insl"),
      (MAS, "O INSL3 faz o gubernáculo inchar entre a 8ª e a 15ª semana e segura o testículo perto da virilha. A segunda fase da descida começa por volta da 25ª.", "amhD"),
      (NOTA, ESQ, ""))
ficha("em_prostata", "Brotos da próstata", "", "Prostatic buds", C, "#d98a4a",
      (O, "Brotos maciços do seio urogenital, logo abaixo da bexiga. Surgem por volta da 10ª semana.", "prostF"),
      (NOTA, ESQ, ""))
ficha("em_vesicula", "Vesícula seminal (em formação)", "", "Developing seminal vesicle", C, "#3f78c9",
      (O, "Nasce do ducto de Wolff. No adulto, junta-se ao ducto deferente e forma o ducto ejaculatório.", "wolffR prostF"),
      (NOTA, "Nenhuma fonte lida dá a semana em que ela surge. O desenho a mostra a partir da 11ª. " + ESQ, ""))
DES = "Desenho esquemático, feito para este atlas. As proporções foram conferidas com figuras publicadas de embriões no estágio 17, de cerca de 41 dias."
ficha("em_corpo", "Embrião inteiro", "Embryo", "Whole embryo", C, "#e6ab93",
      (D, "Com seis semanas, mede cerca de 11 mm da cabeça às nádegas.", "frtA"),
      (O, "O corpo é curvo, com a cabeça dobrada sobre o peito. As mãos são placas, já com os raios dos dedos, e ainda há cauda.", "superf"),
      (NOTA, DES, ""))
ficha("em_coracao", "Coração (no embrião)", "Cor", "Heart, embryonic", C, "#c04a44",
      (O, "Forma uma saliência grande e lisa na frente do corpo, abaixo da face.", "superf"),
      (NOTA, DES, ""))
ficha("em_figado", "Fígado (no embrião)", "Hepar", "Liver, embryonic", C, "#9a4a3e",
      (O, "Já se reconhece no embrião de cerca de 41 dias.", "opt"),
      (NOTA, DES, ""))
ficha("em_intestino", "Intestino (no embrião)", "Intestinum", "Gut, embryonic", C, "#e0a58c",
      (O, "Parte da alça do intestino fica dentro do cordão umbilical nesta fase. É uma etapa normal.", "superf"),
      (NOTA, DES, ""))
ficha("em_coluna", "Coluna e medula (no embrião)", "Columna vertebralis et medulla spinalis", "Spine and spinal cord, embryonic", C, "#e6e2cf",
      (O, "As vértebras em formação e os gânglios ao lado da medula já são visíveis com cerca de 41 dias.", "opt"),
      (NOTA, DES + " Os ductos e as gônadas ficam na frente dela, um conjunto de cada lado.", ""))
ficha("jo_primordiais", "Folículos primordiais", "Folliculi ovarici primordiales", "Primordial follicles", C, "#f0a48d",
      (O, "Cada um é um ovócito parado na meiose, envolvido por células da granulosa. São a reserva do ovário, formada antes do nascimento.", "ooc"),
      (D, "Ao fim da gestação, cada menina tem de 500 mil a 1 milhão. Só cerca de 0,1% chega a ovular.", "ooc"),
      (NOTA, "Desenhados muito aumentados e em pequeno número.", ""))
ficha("jo_foliculo", "Folículo em crescimento", "Folliculus ovaricus", "Growing ovarian follicle", C, "#e6a98e",
      (O, "Células da granulosa em volta de um ovócito. Cresce do estágio primordial ao pré-ovulatório, com cada vez mais camadas de células e, depois, uma cavidade.", "ooc"),
      (Q, "Na ovulação, em resposta ao hormônio luteinizante (LH), solta o ovócito com as células do cumulus.", "ooc"),
      (NOTA, "Em corte, com o ovário em volta. O crescimento, que é longo, foi resumido em segundos.", ""))
ficha("jo_tuba", "Tuba uterina (por dentro)", "Tuba uterina", "Uterine tube, inside", C, "#cf6f73",
      (O, "As fímbrias captam o ovócito. A fecundação em geral ocorre na ampola, a parte larga. O istmo leva o embrião até o útero.", "tuba tubaR"),
      (NOTA, "Aberta pela frente e fora de escala: o embrião tem perto de 0,1 mm e aparece muito aumentado. O caminho foi encurtado.", ""))
# estrutura do embrião: órgão que ela forma em cada sexo
ADULTO = {"em_gonada": ("ovario", "testiculo"), "em_mesonefro": (None, "epididimo"), "em_wolff": (None, "ducto_deferente"), "em_muller": ("ampola_tuba", None),
          "em_canal": ("corpo_utero", None), "em_seio": ("bexiga_f", "bexiga_m"), "em_prostata": (None, "prostata"), "em_vesicula": (None, "vesicula_seminal")}
# órgão do adulto: estrutura de origem, semana em que a ficha abre, texto e fontes
MU, UT, WO = "Parte de cima do ducto de Müller.", "Parte de baixo dos ductos de Müller, que se unem na linha média.", "Ducto de Wolff, mantido pela testosterona."
ORIGEM = {
    "ovario": ("em_gonada", 12, "Gônada em formação, igual nos dois sexos até cerca de seis semanas.", "amhD xxM"),
    "testiculo": ("em_gonada", 8, "Gônada em formação, igual nos dois sexos até cerca de seis semanas.", "amhD xxM"),
    **{k: ("em_muller", 12, MU, "frtB") for k in ("istmo_tuba", "ampola_tuba", "infundibulo_tuba", "fimbrias")},
    **{k: ("em_canal", 12, UT, "frtA frtB") for k in ("fundo_utero", "corpo_utero", "istmo_utero", "colo_utero")},
    "vagina": ("em_canal", 12, "Canal uterovaginal e seio urogenital. A parte de cada um é discutida: estudos recentes apontam o seio para o revestimento.", "frtA frtB"),
    "epididimo": ("em_wolff", 12, "Ducto de Wolff. A maior parte da cabeça vem dos túbulos mesonéfricos.", "eferE wolffR"),
    **{k: ("em_wolff", 12, WO, "wolffR mrkh") for k in ("ducto_deferente",)},
    "vesicula_seminal": ("em_vesicula", 12, WO, "wolffR mrkh"),
    "prostata": ("em_prostata", 12, "Brotos do seio urogenital, por volta da 10ª semana.", "prostF"),
    "uretra": ("em_seio", 12, "A parte prostática vem do seio urogenital.", "prostF"),
    "bexiga_f": ("em_seio", 12, "Seio urogenital.", "frtA prostF"), "bexiga_m": ("em_seio", 12, "Seio urogenital.", "frtA prostF"),
}
for k, (de, s, x, f) in ORIGEM.items():
    E[k]["origem"] = dict(id=de, semana=s)
    n = [c["titulo"] for c in E[k]["campos"]]
    E[k]["campos"].insert(n.index(NOTA) if NOTA in n else len(n), dict(titulo=ORI, texto=x, fontes=f.split()))
for k, (f, m) in ADULTO.items():
    E[k]["adulto"] = dict(feminino=f, masculino=m)

# lugares do zoom contínuo. id: nome, legenda, lugar de cima, parte que leva até ele, partes, dica
NIVEIS = {
    "sp_meio": ("Peça intermediária", "Menos de 1 µm de largura", "espermatozoide", "sp_intermediaria",
                ["mp_mitocondrias", "mp_fibras", "mp_axonema", "mp_anulo", "nv_membrana"], "Aproxime uma mitocôndria para ver por dentro"),
    "mitocondria": ("Mitocôndria", "Em geral, 0,5 a 1 µm de diâmetro", "sp_meio", "mp_mitocondrias",
                    ["mi_externa", "mi_espaco", "mi_interna", "mi_cristas", "mi_atp", "mi_matriz"], ""),
    "sp_principal": ("Peça principal da cauda", "44 a 50 µm, segundo uma revisão", "espermatozoide", "sp_cauda",
                     ["ax_dineina", "ax_pares", "ax_centrais", "ax_raios", "mp_fibras", "ax_bainha", "nv_membrana"], ""),
    "ov_interior": ("Interior do ovócito", "Mitocôndrias de 0,3 a 0,7 µm", "ovocito", "ov_citoplasma",
                    ["ov_mitocondrias", "ov_reticulo", "ov_granulos", "ov_oolema", "ov_microvilos", "ov_perivitelino", "ov_zona"], ""),
    "ov_fuso_perto": ("Fuso da metáfase II", "Os cromossomos à espera da fecundação", "ovocito", "ov_fuso",
                      ["fu_cromossomos", "fu_cinetocoros", "fu_microtubulos"], ""),
    "ov_mito": ("Mitocôndria do ovócito", "Redonda, com poucas cristas", "ov_interior", "ov_mitocondrias",
                ["mi_externa", "mi_espaco", "mi_interna", "mi_cristas", "mi_atp", "mi_matriz", "mi_dna"], ""),
}
DICAS = {"ovario": "Toque no folículo maduro para entrar nele", "foliculo": "Toque no ovócito para ver a célula", "testiculo": "Toque nos túbulos seminíferos para entrar neles", "tuba": "Toque nas pregas para ver a parede cortada", "tuba_parede": "Toque no epitélio para ver as células", "utero": "Toque no endométrio para entrar nele", "endometrio": "Toque numa glândula para ver as células", "tubulo": "Toque em Isolar para estudar só o espermatozoide", "ovocito": "Aproxime o ovócito ou o fuso para ver por dentro", "espermatozoide": "Aproxime a peça intermediária ou a cauda para ver por dentro"}
for k, n in NIVEIS.items():
    assert n[2] in NIVEIS or n[2] in [x for x in DICAS], n[2]
    E[n[3]]["dentro"] = k

# de que órgão do corpo sai cada mergulho. id do órgão: corpo, nome curto, lado do marcador, primeira cena
LUGARES = {
    "testiculo": ("masculino", "Testículo", "E", "testiculo"),
    "ovario": ("feminino", "Ovário", "D", "ovario"),
    "ampola_tuba": ("feminino", "Tuba uterina", "E", "tuba"),
    "corpo_utero": ("feminino", "Útero", None, "utero"),
}
ORGAO = dict(ovario="ovario", foliculo="ovario", testiculo="testiculo", tubulo="testiculo", espermatozoide="testiculo", ovocito="ovario", blastocisto="corpo_utero", implantacao="corpo_utero", utero="corpo_utero", endometrio="corpo_utero", endometrio_celulas="corpo_utero")  # as outras ficam na tuba
CENAS = [
    ["ovario", "Ovário", "Corte, esquemático", ["od_albuginea", "od_cortex", "od_medula", "jo_primordiais", "od_crescimento", "od_maduro", "od_luteo"]],
    ["foliculo", "Folículo maduro", "Pouco antes da ovulação", ["fo_teca", "fo_granulosa", "fo_antro", "fo_cumulus", "fo_ovocito"]],
    ["tuba", "Tuba uterina", "Aberta pela frente, esquemática", ["istmo_tuba", "ampola_tuba", "infundibulo_tuba", "fimbrias", "tb_pregas"]],
    ["tuba_parede", "Parede da tuba", "Ampola cortada de través", ["tb_epitelio", "tb_lamina", "tb_circular", "tb_longitudinal", "tb_serosa"]],
    ["tuba_celulas", "Células da tuba", "O epitélio de perto", ["te_ciliada", "te_secretora", "te_intercalar", "te_lamina", "te_vasos"]],
    ["utero", "Útero", "Corte de frente, esquemático", ["ut_perimetrio", "ut_miometrio", "ut_endometrio", "ut_cavidade", "istmo_utero", "colo_utero", "istmo_tuba"]],
    ["endometrio", "Endométrio", "Depois da ovulação", ["en_epitelio", "en_glandulas", "en_funcional", "en_basal", "en_espirais", "en_retas", "ut_miometrio"]],
    ["endometrio_celulas", "Células do endométrio", "Boca da glândula", ["ee_ciliada", "ee_secretora", "ee_secrecao", "ee_estroma", "en_espirais"]],
    ["testiculo", "Testículo", "Corte de lado, esquemático", ["tu_albuginea", "tu_septos", "tu_tubulos", "tu_rede", "tu_eferentes", "epididimo", "ducto_deferente"]],
    ["tubulo", "Túbulo seminífero", "Cerca de 180 µm de diâmetro", ["ts_gonia", "ts_citos", "ts_espermatides", "ts_espermatozoides", "ts_sertoli", "ts_barreira", "ts_parede", "ts_leydig"]],
    ["espermatozoide", "Espermatozoide", "Gameta masculino", ["sp_acrossomo", "sp_cabeca", "sp_intermediaria", "sp_cauda"]],
    ["ovocito", "Ovócito (óvulo)", "Liberado na ovulação", ["ov_corona", "ov_zona", "ov_citoplasma", "ov_fuso", "ov_polar1"]],
    ["fecundacao", "Fecundação", "Em geral, na ampola da tuba", ["fe_penetra", "fe_espermatozoides", "ov_zona", "ov_citoplasma", "ov_fuso", "ov_polar1"]],
    ["zigoto", "Zigoto", "Dia 1", ["zi_celula", "zi_pronucleos", "zi_polares", "ov_zona"]],
    ["c2", "2 células", "Clivagem", ["cl_blastomeros", "zi_polares", "ov_zona"]],
    ["c4", "4 células", "Dia 2", ["cl_blastomeros", "zi_polares", "ov_zona"]],
    ["c8", "8 células", "Dia 3", ["cl_blastomeros", "zi_polares", "ov_zona"]],
    ["morula", "Mórula", "Por volta do dia 4", ["mo_celulas", "ov_zona"]],
    ["blastocisto", "Blastocisto", "Por volta do dia 5", ["bl_embrioblasto", "bl_trofoblasto", "bl_cavidade", "ov_zona"]],
    ["implantacao", "Implantação", "Dias 6 a 7", ["im_embrioblasto", "im_sincicio", "im_cito", "bl_cavidade", "im_endometrio"]],
    ["formacao_f", "Formação feminina", "", ["em_gonada", "em_muller", "em_canal", "em_wolff", "em_mesonefro", "em_gubernaculo", "em_seio"]],
    ["formacao_m", "Formação masculina", "", ["em_gonada", "em_wolff", "em_muller", "em_mesonefro", "em_gubernaculo", "em_seio", "em_prostata", "em_vesicula"]],
    ["filme", "Os primeiros dias", "", ["jo_foliculo", "jo_primordiais", "fe_penetra", "ov_citoplasma", "zi_pronucleos", "cl_blastomeros", "mo_celulas", "bl_embrioblasto", "bl_trofoblasto", "im_embrioblasto", "im_sincicio", "im_cito", "ov_corona", "jo_tuba", "ov_zona", "im_endometrio", "zi_polares", "bl_cavidade", "fe_espermatozoides", "zi_celula", "ov_polar1", "ov_fuso"]],
]
# linha do tempo: o texto de cada semana, com as mesmas fontes das fichas
IGUAL = "Igual nos dois sexos: uma gônada e dois pares de ductos"
PAI = {"espermatozoide": "tubulo", "tubulo": "testiculo", "foliculo": "ovario", "tuba_parede": "tuba", "tuba_celulas": "tuba_parede", "endometrio": "utero", "endometrio_celulas": "endometrio"}
ACIMA = {"ovocito": "foliculo"}  # camada de cima que não tira a cena da fileira de etapas  # cena que só se abre de dentro de outra
# antes da semana 6 na barra: o embrião inteiro e as camadas até os órgãos sexuais. Não são semanas, são degraus de aproximação
ONDE = {4: "O embrião inteiro, com cerca de 11 mm", 4.7: "Por dentro: na frente, coração, fígado e intestino", 5.25: "Atrás deles, junto da coluna: gônadas e ductos"}
CAMADAS_EMBRIAO = ["em_corpo", "em_coracao", "em_figado", "em_intestino", "em_coluna", "em_gonada", "em_wolff"]
SEMANAS = {
    "formacao_f": {6: IGUAL, 7: "Os ductos de Müller crescem para baixo", 8: "Os ductos de Müller começam a se unir no meio", 9: "O septo entre os dois some e fica um canal só", 10: "O canal do útero está formado, e Wolff regride", 12: "Müller formou as tubas, em cima, e o útero, no meio"},
    "formacao_m": {6: IGUAL, 7: "O gene SRY leva a gônada a virar testículo", 8: "Um hormônio do testículo faz Müller regredir", 9: "Müller regride; a testosterona mantém Wolff", 10: "De Müller só restam as pontas; surge a próstata", 12: "Wolff forma epidídimo, deferente e vesícula seminal"},
}
# filme: o texto vale do instante indicado em diante. O número é o dia desde a fecundação; antes de 0, sem escala
DIAS = {-1: "Formado antes do nascimento, o ovócito amadurece", -0.62: "Ovulação: o folículo se abre e solta o ovócito", -0.4: "As fímbrias levam o ovócito para a tuba", -0.15: "Os espermatozoides chegam pelo lado do útero", 0.12: "Fecundação: um deles entra no ovócito",
        0.45: "Zigoto: os dois pronúcleos se aproximam", 1.4: "Primeira divisão: 2 células", 2: "Segunda divisão: 4 células", 3: "Terceira divisão: 8 células", 4: "Mórula, na chegada ao útero", 5: "Blastocisto: forma-se uma cavidade", 5.6: "O blastocisto sai da zona pelúcida", 6.12: "Implantação: ele se prende e entra no endométrio"}

E["ts_espermatozoides"]["mergulho"] = "espermatozoide"
E["tu_tubulos"]["mergulho"] = "tubulo"
E["od_maduro"]["mergulho"] = "foliculo"
E["tb_pregas"]["mergulho"] = "tuba_parede"
E["tb_epitelio"]["mergulho"] = "tuba_celulas"
E["ut_endometrio"]["mergulho"] = "endometrio"
E["en_glandulas"]["mergulho"] = "endometrio_celulas"
E["fo_ovocito"]["mergulho"] = "ovocito"
for i, l in LUGARES.items():
    if l[3]: E[i]["mergulho"] = l[3]
for i, e in E.items():
    if e["camada"] != C:  # no corpo, as quatro seções da ficha aprovada são obrigatórias, nesta ordem
        titulos = [c["titulo"] for c in e["campos"] if c["titulo"] not in (NOTA, ORI)]
        assert titulos == [FUN, VAS, INE, CLI], f"{i}: seções {titulos}"
    for c in e["campos"]:
        assert c["titulo"] == NOTA or c["fontes"] or c.get("estado"), f"{i}: {c['titulo']} sem fonte"
        assert c.get("estado") in (None, NAO_APLICA, PENDENTE), f"{i}: estado desconhecido"
        for f in c["fontes"]:
            assert f in FONTES, f"{i}: fonte desconhecida {f}"
for partes in [CAMADAS_EMBRIAO] + [c[3] for c in CENAS] + [n[4] for n in NIVEIS.values()]:
    for p in partes:
        assert p in E, p
# ----- No corte: o que o desenho da face cortada representa -----
# Conferido por trechos devolvidos pela busca (o NCBI barra a leitura automática das páginas). Falta a leitura por um profissional.
FONTES.update({
    "hBexiga": ("Histology, Bladder. StatPearls", N + "NBK540963/"),
    "hUtero": ("Physiology, Uterus. PubMed", "https://pubmed.ncbi.nlm.nih.gov/32491507/"),
    "hColo": ("Cervix, Vagina and Vestibule. Histology at SIU", "https://histology.siu.edu/erg/cervix.htm"),
    "hColoG": ("Cervix. Histology Guide", "https://histologyguide.com/slideview/MHS-207-cervix/18-slide-1.html"),
    "hVagina": ("Female Reproductive System. Duke Histology", "https://histology.oit.duke.edu/NormalBody/FemaleRepro/FemaleRepro.html"),
    "hUreter": ("Urinary system: Ureter. Leeds Histology Guide", "https://www.histology.leeds.ac.uk/urinary/ureter.php"),
    "hOvario": ("Ovary. Leeds Histology Guide", "https://histology.leeds.ac.uk/home/female/ovary/"),
    "hOsso": ("Anatomy, Bones. StatPearls", N + "NBK537199/"),
    "hProst": ("Male Reproductive Organ Anatomy. Medscape", "https://emedicine.medscape.com/article/1899075-overview"),
    "hMasc": ("Male Reproductive System. GWU Histology", "https://blogs.gwu.edu/smhs-histology/male-reproductive-system/"),
    "hEscroto": ("Anatomy, Abdomen and Pelvis, Scrotum. PubMed", "https://pubmed.ncbi.nlm.nih.gov/31751083/"),
})
CORTE_AVISO = " Desenho ilustrativo: cores e espessuras não são medidas."
def no_corte(padrao, texto, fontes):
    for ident, e in E.items():
        if re.fullmatch(padrao, ident):
            e["campos"].append(dict(titulo="No corte", texto=texto + CORTE_AVISO, fontes=fontes.split()))
no_corte(r"(osso_quadril|sacro)_[fm]", "Por fora, a camada compacta (cortical); por dentro, o osso esponjoso (trabecular).", "hOsso")
no_corte(r"bexiga_[fm]", "De dentro para fora: urotélio e lâmina própria, músculo detrusor em três subcamadas e a camada externa (serosa ou adventícia).", "hBexiga")
no_corte(r"reto_[fm]", "De dentro para fora: mucosa, submucosa, músculo circular, músculo longitudinal e a camada externa.", "reto")
no_corte(r"(fundo|corpo|istmo)_utero|corno_uterino", "De dentro para fora: endométrio, miométrio (músculo liso, a camada espessa) e perimétrio.", "hUtero")
no_corte(r"colo_utero", "A mucosa endocervical, de epitélio colunar simples, com criptas e glândulas de muco, reveste o canal. A parede é um estroma sobretudo fibroso, denso, rico em colágeno e fibras elásticas, com pouco músculo liso entremeado, ao contrário do miométrio do corpo. Nesta imagem, o colo usa a mesma textura do corpo do útero.", "hColo hColoG")
no_corte(r"vagina", "De dentro para fora: mucosa de epitélio escamoso estratificado, com pregas; músculo liso; e adventícia.", "hVagina")
no_corte(r"ureter_[fm]", "De dentro para fora: urotélio e lâmina própria, músculo liso e adventícia.", "hUreter")
no_corte(r"ducto_deferente", "De dentro para fora: mucosa, músculo liso espesso (uma camada circular entre duas longitudinais) e adventícia.", "deferente")
no_corte(r"ovario", "Córtex na periferia, com os folículos logo abaixo da túnica albugínea, e medula no centro, com os vasos.", "hOvario")
no_corte(r"testiculo", "A túnica albugínea envolve o testículo, e septos finos o dividem em lóbulos.", "testis")
no_corte(r"epididimo", "Um ducto muito enovelado, cortado várias vezes no mesmo plano.", "testis")
no_corte(r"prostata", "Glândulas ramificadas dentro de um estroma de fibras e músculo.", "hProst hMasc")
no_corte(r"vesicula_seminal", "Estrutura tubuloalveolar, vista em várias cavidades no mesmo corte.", "hMasc")
no_corte(r"corpo_(cavernoso|esponjoso)", "Tecido erétil: uma rede de espaços vasculares que se enchem de sangue na ereção.", "hProst")
no_corte(r"escroto", "Pele e, logo abaixo, o músculo dartos; mais fundo, as fáscias que envolvem o testículo.", "hEscroto")

def pecas(nome):
    b = (Path(__file__).resolve().parent.parent / "modelos" / f"{nome}.glb").read_bytes()
    j = json.loads(b[20:20 + int.from_bytes(b[12:16], "little")])
    return sorted({n["name"].split("-")[0] for n in j["nodes"] if "mesh" in n})


MODELOS = {m: pecas(m) for m in ("feminino", "masculino")}
assert set(MODELOS["feminino"] + MODELOS["masculino"]) == {i for i, e in E.items() if e["camada"] != C}
usadas = {f for e in E.values() for c in e["campos"] for f in c["fontes"]}
print(len(E), "estruturas,", len(usadas), "fontes; sem uso:", sorted(set(FONTES) - usadas))
print("Pendentes:", ", ".join(f"{i} ({c['titulo']})" for i, e in E.items() for c in e["campos"] if c.get("estado") == PENDENTE))
destino = Path(__file__).resolve().parent.parent / "dados" / "fichas.json"
destino.write_text(json.dumps(dict(
    fontes={k: dict(titulo=t, link=u) for k, (t, u) in FONTES.items() if k in usadas},
    estruturas=E, modelos=MODELOS, cenas=[dict(id=a, nome=b, quando=c, partes=d, dica=DICAS.get(a, ""), **(dict(corpo={"f": "feminino", "m": "masculino"}[a[-1]], semanas=SEMANAS[a], onde=list(ONDE.items()), antes=CAMADAS_EMBRIAO) if a in SEMANAS else dict(corpo="feminino", dias=list(DIAS.items())) if a == "filme" else dict(orgao=ORGAO.get(a, "ampola_tuba"), **(dict(pai=PAI[a]) if a in PAI else {}), **(dict(acima=ACIMA[a]) if a in ACIMA else {})))) for a, b, c, d in CENAS],
    lugares={k: dict(corpo=a, nome=b, lado=c, cena=d) for k, (a, b, c, d) in LUGARES.items()},
    niveis={k: dict(nome=a, quando=b, pai=c, partes=e, dica=f) for k, (a, b, c, _, e, f) in NIVEIS.items()}), ensure_ascii=False, indent=1))

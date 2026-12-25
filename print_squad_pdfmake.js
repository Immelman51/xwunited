/**
 * print_squad_pdfmake.js
 * ----------------------------------------------------------------
 * Adaptation de print_squad.js : au lieu de manipuler le DOM
 * (createElement/appendChild/innerHTML), ces fonctions construisent
 * des objets pdfmake (tables, cellules, stacks).
 *
 * Ce fichier suppose que xwing-pdf-example.js est chargé avant
 * (pour cm(), parseHtmlToPdfmakeText(), preloadImages(), etc.)
 */

// ---------------------------------------------------------------------
// 0. RÉGLAGES DE MISE EN PAGE (hauteurs en cm)
// ---------------------------------------------------------------------
// Budget : A4 = 29,7cm - 2 * 0,8cm de marges = 28,1cm utiles.
// Table pilote "pleine" (compétence + chassis + 6 upgrades) :
//   ENTETE + NB_CASES*CASE_STAT + 2*LIGNE_UPGRADE = 0,75 + 3 + 1,6 = 5,35cm
// (un peu plus si compétence + chassis dépassent 3cm de texte).
// Page 1 : leader (3cm) + 4 pilotes (~21cm) + espaces ≈ 25-26cm < 28,1cm.
const MEP = {
  MARGE_PAGE_HAUT_BAS: 0.8, // marges haut et bas de la page
  MARGE_PAGE_COTES: 1,      // marges gauche et droite de la page
  ESPACE_TABLES: 0.3,       // espace vertical entre deux tables
  LEADER_LIGNE: 1.5,        // hauteur de chacune des 2 lignes du leader
  ENTETE: 0.75,             // ligne 1 pilote : faction / skill / nom / coût
  NB_CASES: 5,              // cases stats / actions par colonne (max 5 dans ships.json)
  CASE_STAT: 0.6,           // une case stat / action (les icônes d'action font 0,6cm)
  LIGNE_UPGRADE: 0.8,       // une ligne de 3 upgrades
  ICONE_CHARGE_FORCE: 0.7,  // icônes de charge / force (upgrades et en-tête pilote)
};
/** Hauteur de la zone centrale (= hauteur des colonnes stats et actions). */
const HAUTEUR_ZONE_CENTRALE = () => MEP.NB_CASES * MEP.CASE_STAT;

// ---------------------------------------------------------------------
// 1. LEADER — grille fixe 19 colonnes de 1cm, blocs de lignes de 0,5cm
// ---------------------------------------------------------------------
function buildLeaderTable() {
  const factionImgs = [];
  for (let i = 0; i < 3; i++) {
    if (leaders[lID]['leaderfaction'][i] !== '') {
      const chemin = `img/${leaders[lID]['leaderfaction'][i]}mini.png`;
      cheminsImagesLeader.push(chemin);
      factionImgs.push(chemin);
    }
  }
  const leaderName =
    leaders[lID]['leadername_' + language] + (listValidity === false ? ' (NOT VALID)' : '');

  const nbrOfLeaderCharges = leaders[lID]['charge'][0];
  let chargeImgPath = null;
  switch (leaders[lID]['charge'][1]) {
    case 'red':
      chargeImgPath = 'img/chargestatRed.png';
      break;
    case 'yellow':
      chargeImgPath = 'img/chargestat.png';
      break;
    case '0':
      break;
    default:
      console.log(
        'This leader charge configuration has not been programmed in buildLeaderTable(). There might be a mistake in leaders.json.'
      );
  }
  if (chargeImgPath) cheminsImagesLeader.push(chargeImgPath);

  const nomEtCharges = {
    columns: [
      { text: leaderName + ' ', style: 'leaderName', width: 'auto' },
      { text: '', width: '*' },
      ...(chargeImgPath
        ? Array.from({ length: nbrOfLeaderCharges }, () => ({ image: chargeImgPath, width: cm(1.5) }))
        : []),
    ],
    verticalAlignment: 'center',
  };
    
    const abilityLeaderHtml = leaders[lID]['leaderability_' + language];
    const mVLeader = cm(margeCentrageVertical(MEP.LEADER_LIGNE, estimerHauteurTexte(abilityLeaderHtml, 17.8, 8)));
 
  const widths = [...Array(17).fill(cm(1)), cm(2)];

  return {
    table: {
      widths,
      heights: [cm(MEP.LEADER_LIGNE), cm(MEP.LEADER_LIGNE)],
      body: [
        [
          factionImgs[0]
            ? { stack: factionImgs.map((c) => ({ image: c, width: cm(0.9) })) }
            : {},
          { ...celluleLargeurFixe(nomEtCharges, 17, MEP.LEADER_LIGNE), colSpan: 17 },
          ...Array(16).fill({}),
        ],
        [
          {
            ...celluleLargeurFixe(
                                  {
                                    text: parseHtmlToPdfmakeText(abilityLeaderHtml),
                                    style: 'competenceText',
                                    alignment: 'center',
                                    margin: [cm(0.1), mVLeader, cm(0.1), mVLeader],
                                  },
              18,
              MEP.LEADER_LIGNE
            ),
            colSpan: 18,
          },
          ...Array(17).fill({}),
        ],
      ],
    },
    layout: LAYOUT_BORDURE_EXTERIEURE,
    margin: [0, 0, 0, cm(MEP.ESPACE_TABLES)],
  };
}

// ---------------------------------------------------------------------
// 2. ACTIONS D'UN PILOTE
// ---------------------------------------------------------------------
function buildPilotActionsArray(x) {
  const pilotID = pilotdata[x][0];
  const shipID = pilots[pilotID]['shipId'];
  const actionsArray = ships[shipID]['actions'];
  const result = [];

  for (let g = 0; g < actionsArray.length; g++) {
    if (actionsArray[g][0] === 0) {
      result.push({ type: 'simple', code: actionsArray[g][1] });
    } else if (actionsArray[g][0] === 1) {
      result.push({ type: 'linked', code1: actionsArray[g][1], code2: actionsArray[g][2] });
    } else {
      console.log('there is a mistake in ships.json for ship ID n°' + shipID);
    }
  }
  return result;
}

function applyDroidOverride(actionsArray, droidEquipped) {
  if (!droidEquipped) return actionsArray;
  const swap = (code) => (code === 'Fo W' ? 'Cc W' : code === 'Fo R' ? 'Cc R' : code);
  return actionsArray.map((a) =>
    a.type === 'simple'
      ? { ...a, code: swap(a.code) }
      : { ...a, code1: swap(a.code1), code2: swap(a.code2) }
  );
}

function buildSingleActionCell(action) {
  if (!action) return { text: '' };
  if (action.type === 'simple') {
    const chemin = `img/${action.code}.png`;
    cheminsImagesActions.push(chemin);
    return { image: chemin, fit: [cm(0.60), cm(0.60)], alignment: 'center', verticalAlignment: 'center' };
  }
  const chemin1 = `img/${action.code1}.png`;
  const chemin2 = `img/${action.code2}.png`;
  cheminsImagesActions.push(chemin1, 'img/fleche.png', chemin2);
  return {
    columns: [
      { image: chemin1, fit: [cm(0.60), cm(0.60)] },
      { image: 'img/fleche.png', fit: [cm(0.3), cm(0.60)], alignment: 'center' },
      { image: chemin2, fit: [cm(0.60), cm(0.60)] },
    ],
    columnGap: 1,
    verticalAlignment: 'center',
  };
}

// ---------------------------------------------------------------------
// 3. CAPACITÉS DE CHASSIS
// ---------------------------------------------------------------------
function computeChassisTexts(cid, language) {
  const texts = { chs1: '', chs2: '', chs3: '' };
  const from = { chs1: null, chs2: null, chs3: null };

  if (cid.length === 1) {
    const c0 = chassis[cid[0]];
    if (c0['nbrOfEffects'] === 1) {
      texts.chs1 = c0['name_'+language] + ' : ' + c0['effect1_' + language];
      from.chs1 = cid[0];
    } else if (c0['nbrOfEffects'] === 2) {
      texts.chs1 = c0['name_'+language] + ' : ';
      texts.chs2 = c0['effect2_' + language];
      texts.chs3 = c0['effect3_' + language];
      from.chs2 = cid[0];
      from.chs3 = cid[0];
    }
  } else if (cid.length === 2) {
    const c0 = chassis[cid[0]];
    const c1 = chassis[cid[1]];
    if (c0['nbrOfEffects'] === 2) {
      texts.chs1 = c1['name_'+language] + ' : ' +c1['effect1_' + language];
      texts.chs2 = c0['effect2_' + language];
      texts.chs3 = c0['effect3_' + language];
      from.chs1 = cid[1];
      from.chs2 = cid[0];
      from.chs3 = cid[0];
    }
    if (c1['nbrOfEffects'] === 2) {
      texts.chs1 = c0['name_'+language] + ' : ' +c0['effect1_' + language];
      texts.chs2 = c1['effect2_' + language];
      texts.chs3 = c1['effect3_' + language];
      from.chs1 = cid[0];
      from.chs2 = cid[1];
      from.chs3 = cid[1];
    }
    if (c0['nbrOfEffects'] === 1 && c1['nbrOfEffects'] === 1) {
      texts.chs2 = c0['name_'+language] + ' : ' +c0['effect1_' + language];
      texts.chs3 = c1['name_'+language] + ' : ' +c1['effect1_' + language];
      from.chs2 = cid[0];
      from.chs3 = cid[1];
    }
  }

  return { texts, from };
}

function applyRemoveClassToChassis(chassisTexts, chassisFrom, chassisIdVise) {
  ['chs1', 'chs2', 'chs3'].forEach((k) => {
    if (chassisFrom[k] === chassisIdVise) chassisTexts[k] = '';
  });
}

function applyChangeChassis(chassisTexts, chassisFrom, chassisIdVise, nouveauTexte) {
  ['chs1', 'chs2', 'chs3'].forEach((k) => {
    if (chassisFrom[k] === chassisIdVise) chassisTexts[k] = nouveauTexte;
  });
}

// ---------------------------------------------------------------------
// 4. STATS DU VAISSEAU
// ---------------------------------------------------------------------
function buildStatsList(sid) {
  const stats = [];
  stats.push({
    valeur: ships[sid]['attack'][0][1],
    chemin: `img/attack${ships[sid]['attack'][0][0]}.png`,
    style: 'attackText',
  });
  if (ships[sid]['attack'].length === 2) {
    stats.push({
      valeur: ships[sid]['attack'][1][1],
      chemin: `img/attack${ships[sid]['attack'][1][0]}.png`,
      style: 'attackText',
    });
  }
  stats.push({ valeur: ships[sid]['agility'], chemin: 'img/agility.png', style: 'agilityText' });
  stats.push({ valeur: ships[sid]['hull'], chemin: 'img/hull.png', style: 'hullText' });
  stats.push({ valeur: ships[sid]['shields'], chemin: 'img/shield.png', style: 'shieldText' });
  return stats;
}

function buildSingleStatCell(stat) {
  if (!stat) return { text: '' };
  return {
    columns: [
      // Largeur fixe + alignement à droite : le chiffre se décale vers la
      // droite (loin de la bordure gauche) SANS déplacer l'image, puisque
      // la position de l'image dépend de la largeur totale de ce qui la
      // précède (ici : largeur fixe du chiffre + columnGap), qui elle ne
      // change pas. Augmente/réduis LARGEUR_CHIFFRE pour ajuster le décalage.
      { text: String(stat.valeur), style: stat.style, width: cm(0.35), alignment: 'right' },
      { image: stat.chemin, fit: [cm(0.35), cm(0.35)] },
    ],
    columnGap: 0,
    // verticalAlignment ne fonctionne pas de façon fiable sur du contenu
    // columns (déjà rencontré pour les upgrades) -> on pousse manuellement
    // vers le bas via une marge. Augmente/réduis cette valeur pour ajuster.
    margin: [0, cm(0.1), 0, 0],
  };
}

// ---------------------------------------------------------------------
// 5. UNE AMÉLIORATION (upgrade) ÉQUIPÉE
// ---------------------------------------------------------------------
/**
 * Image d'action affichée dans une case d'upgrade (img/add...Action.png,
 * img/link...Action.png). Le chemin est ajouté à cheminsImagesUpgrades pour
 * être préchargé en base64 (sinon l'image est retirée du PDF), et l'image est
 * réduite à MEP.LIGNE_UPGRADE x MEP.LIGNE_UPGRADE pour ne pas agrandir la ligne.
 */
function imageActionUpgrade(nom) {
  const chemin = `img/${nom}.png`;
  if (!cheminsImagesUpgrades.includes(chemin)) cheminsImagesUpgrades.push(chemin);
  return { image: chemin, fit: [cm(MEP.LIGNE_UPGRADE), cm(MEP.LIGNE_UPGRADE)], width: cm(MEP.LIGNE_UPGRADE) };
}

/**
 * Centrage vertical des éléments d'une case d'upgrade dans sa ligne. pdfmake
 * 0.2.9 ne sait pas centrer verticalement des `columns` : on ajoute à chaque
 * élément une marge haute de (hauteurLigne - hauteur) / 2.
 * Toutes les icônes utilisées ici sont (quasi) carrées : hauteur = largeur.
 */
const HAUTEUR_LIGNE_TEXTE_UPGRADE = 7 * 1.17; // pt : fontSize de upgradeName x interligne de Roboto
function centrerVerticalement(items) {
  const hauteur = (it) => (it.image ? it.width : HAUTEUR_LIGNE_TEXTE_UPGRADE);
  // Référence = hauteur d'une ligne d'upgrades (et pas seulement l'élément le
  // plus haut de la case) : toutes les cases d'une ligne partagent le même
  // milieu, qu'elles aient des icônes de charge ou non.
  const hauteurMax = Math.max(cm(MEP.LIGNE_UPGRADE), ...items.map(hauteur));
  return items.map((it) => ({ ...it, margin: [0, (hauteurMax - hauteur(it)) / 2, 0, 0] }));
}

function buildUpgradeCell(uid, x, context) {
  const columnItems = [
    { image: `img/${upgrades[uid]['slot']}.png`, width: cm(0.5) },
    { text: upgrades[uid]['name_' + language], style: 'upgradeName', width: 'auto' },
  ];

  let hideCell = false;

  switch (upgrades[uid]['add_Data'][0]) {
    case 'removeclass':
      applyRemoveClassToChassis(context.chassisTexts, context.chassisFrom, upgrades[uid]['add_Data'][1]);
      break;
    case 'changeChassis':
      applyChangeChassis(
        context.chassisTexts,
        context.chassisFrom,
        upgrades[uid]['add_Data'][1],
        upgrades[uid]['add_Data'][2]
      );
      hideCell = true;
      break;
    case 'droid':
      context.droidEquipped = true;
      break;
    case 'add_action': { //is not used anymore
      const actionToAdd = upgrades[uid]['add_Data'][1];
      if (actionToAdd[0] === 0) {
        context.actionsArray.push({ type: 'simple', code: actionToAdd[1] });
      } else if (actionToAdd[0] === 1) {
        context.actionsArray.push({ type: 'linked', code1: actionToAdd[1], code2: actionToAdd[2] });
      } else {
        console.log('there is a mistake in add_data in pilots.json');
      }
      break;
    }
    default:
      break;
  }

  const nbrcharge = upgrades[uid]['charge'][0];
  console.log(upgrades[uid]['name']);
  for (let j = 0; j < nbrcharge; j++) {
    switch (upgrades[uid]['charge'][1]){
      case "yellow":
        columnItems.push({ image: 'img/chargestat.png', width: cm(MEP.ICONE_CHARGE_FORCE) });
        break;
      case "red" :
        columnItems.push({ image: 'img/chargestatRed.png', width: cm(MEP.ICONE_CHARGE_FORCE) });
        break;
      case "" :
        break;
      default :
        // Image d'action ajoutée (img/add...Action.png) : enregistrée pour le
        // préchargement, et à la hauteur d'une ligne d'upgrades.
        columnItems.push(imageActionUpgrade(upgrades[uid]['charge'][1]));
        break;
    }
  }

  switch (upgrades[uid]['charge'][2]) {
    case '+':
      columnItems.push({ image: 'img/chargeplus.png', width: cm(0.3) });
      break;
    case '-':
      columnItems.push({ image: 'img/chargeminus.png', width: cm(0.3) });
      break;
    case '':
    case '0':       // charges sans évolution
    case undefined: // upgrade sans charge : [0]
      break;
    default:
       columnItems.push(imageActionUpgrade(upgrades[uid]['charge'][2]));
       break;
  }

  
  for (let j = 0; j < upgrades[uid]['force']; j++) {
    columnItems.push({ image: 'img/forcestat.png', width: cm(MEP.ICONE_CHARGE_FORCE) });
  }

  // Centrage horizontal : deux colonnes vides '*' de part et d'autre se
  // partagent la place restante, le reste (icône, nom, charges) a sa largeur
  // naturelle ('auto' ou fixe) -> le groupe se retrouve au milieu de la case.
  const espaceur = () => ({ text: '', width: '*' });
  return hideCell ? null : { columns: [espaceur(), ...centrerVerticalement(columnItems), espaceur()], columnGap: 3 };
}

// ---------------------------------------------------------------------
// 6. TABLEAU COMPLET D'UN PILOTE — grille fixe 18 colonnes
// ---------------------------------------------------------------------
/** true si un texte (HTML) n'est pas vide / pas seulement des espaces. */
function texteNonVide(html) {
  // Une balise vide (ex: "<div class='text'></div>") ne compte pas comme du
  // texte ; une icône <img> si.
  if (typeof html !== 'string') return false;
  const visible = html
    .replace(/<img[^>]*>/gi, 'X')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ');
  return visible.trim() !== '';
}

/**
 * Variante alignée à gauche d'une case d'upgrade (lignes du bas) : on retire
 * l'espaceur de gauche, le groupe (icône, nom, charges) démarre donc au début
 * de la case, avec un petit retrait de 0,15cm.
 */
function alignerUpgradeAGauche(cellule) {
  if (!cellule || !cellule.columns) return cellule;
  return { ...cellule, columns: cellule.columns.slice(1), margin: [cm(0.15), 0, 0, 0] };
}

/** Une ligne de 3 upgrades, largeurs en cm (total = largeur de la zone). */
function ligneUpgrades(cellules, largeursCm, hauteurCm) {
  const emptyCell = () => ({ text: '' });
  return ligneLargeurFixe(
    [cellules[0] || emptyCell(), cellules[1] || emptyCell(), cellules[2] || emptyCell()],
    largeursCm,
    hauteurCm
  );
}

/**
 * Estime la hauteur (cm) d'un texte HTML de police `taillePt` dans une largeur
 * `largeurCm`. Approximation (largeur moyenne d'un caractère ≈ 0,5 x taille de
 * police) : pdfmake ne donne pas la hauteur avant la mise en page, il faut
 * pourtant savoir combien d'upgrades tiennent à côté du texte.
 */
function estimerHauteurTexte(html, largeurCm, taillePt) {
  const PT_PAR_CM = 72 / 2.54;
  const caracteresParLigne = Math.max(1, Math.floor((largeurCm * PT_PAR_CM) / (0.5 * taillePt)));
  const paragraphes = String(html)
    .replace(/<img[^>]*>/gi, 'XX') // une icône ≈ 2 caractères
    .split(/<br\s*\/?>/i)
    .map((p) => p.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, ' ').trim());
  const nbLignes = paragraphes.reduce(
    (total, p) => total + Math.max(1, Math.ceil(p.length / caracteresParLigne)),
    0
  );
  return (nbLignes * taillePt * 1.2) / PT_PAR_CM;
}

/**
 * Zone centrale du tableau pilote (16 colonnes entre les stats et les actions,
 * HAUTEUR_ZONE_CENTRALE() de haut au minimum), découpée en 2 BLOCS de même
 * hauteur (la moitié de la zone chacun) :
 *   - bloc du haut : la compétence du pilote
 *   - bloc du bas ("lignes 7 à 9") : le chassis, ou à défaut les upgrades
 *
 * Les blocs sont empilés depuis le haut, sans bloc vide intercalé :
 *   1. la compétence, si elle n'est pas vide                (1 BLOC)
 *   2. le(s) texte(s) de chassis, s'il y en a               (1 BLOC)
 *   3. chaque BLOC resté libre reçoit UNE ligne de 2 upgrades (max), centrée
 *      verticalement dans le BLOC -> 2 lignes d'upgrades maximum
 * Un texte trop long pour son BLOC l'agrandit (hauteur estimée), et la place
 * libre est réduite d'autant (un BLOC entamé n'est plus disponible). Les upgrades qui ne tiennent pas dans la zone
 * centrale partent dans les lignes du bas (3 par ligne).
 */
/** Marge (cm) à mettre en haut ET en bas d'un texte pour le centrer verticalement dans un bloc. */
function margeCentrageVertical(hauteurBlocCm, hauteurTexteCm, mini = 0.05) {
  return Math.max(mini, (hauteurBlocCm - hauteurTexteCm) / 2);
}

function buildZoneCentrale(abilityHtml, chassisTexts, upgradeCells, largeurCm = 16) {
  const upgradesValides = upgradeCells.filter(Boolean);
  const BLOC = HAUTEUR_ZONE_CENTRALE() / 2;
  const MARGE_TEXTE = 0.05; // cm, au-dessus et en dessous de chaque texte
  const blocs = [];
  let hauteurUtilisee = 0;

  /** Bloc de hauteur fixe BLOC (s'agrandit si le texte est plus long). */
  const blocFixe = (contenu, hauteurTexteEstimee) => {
    hauteurUtilisee += Math.max(BLOC, hauteurTexteEstimee + 2 * MARGE_TEXTE);
    return celluleLargeurFixe(contenu, largeurCm, BLOC);
  };

    if (texteNonVide(abilityHtml)) {
      const hTexte = estimerHauteurTexte(abilityHtml, largeurCm - 0.2, 8);
      const mV = cm(margeCentrageVertical(BLOC, hTexte, MARGE_TEXTE));
      blocs.push(
        blocFixe(
          {
            text: parseHtmlToPdfmakeText(abilityHtml),
            style: 'abilityDescription',
            alignment: 'center',
            margin: [cm(0.1), mV, cm(0.1), mV],
          },
          hTexte
        )
      );
    }

  const chassisItem = (texte) => ({
    text: parseHtmlToPdfmakeText(texte),
    style: 'chassisText',
    alignment: 'center',
    margin: [cm(0.1), cm(MARGE_TEXTE), cm(0.1), cm(MARGE_TEXTE)],
  });
  if (texteNonVide(chassisTexts.chs1)) {
    blocs.push(blocFixe(chassisItem(chassisTexts.chs1), estimerHauteurTexte(chassisTexts.chs1, largeurCm - 0.2, 8)));
  } else if (texteNonVide(chassisTexts.chs2) || texteNonVide(chassisTexts.chs3)) {
    blocs.push(
      blocFixe(
        ligneLargeurFixe(
          [
            texteNonVide(chassisTexts.chs2) ? chassisItem(chassisTexts.chs2) : { text: '' },
            texteNonVide(chassisTexts.chs3) ? chassisItem(chassisTexts.chs3) : { text: '' },
          ],
          [8, 8]
        ),
        Math.max(
          texteNonVide(chassisTexts.chs2) ? estimerHauteurTexte(chassisTexts.chs2, 7.8, 8) : 0,
          texteNonVide(chassisTexts.chs3) ? estimerHauteurTexte(chassisTexts.chs3, 7.8, 8) : 0
        )
      )
    );
  }

  // BLOCS restés libres dans la zone centrale -> une ligne d'upgrades par BLOC
  const placeLibre = HAUTEUR_ZONE_CENTRALE() - hauteurUtilisee;
  const nbBlocsLibres = Math.max(0, Math.floor(placeLibre / BLOC + 1e-6));
  const PAR_LIGNE_HAUT = 2; // 2 upgrades maximum par ligne dans la zone centrale
  const nbLignesHaut = Math.min(nbBlocsLibres, Math.ceil(upgradesValides.length / PAR_LIGNE_HAUT));
  const margeCentrage = cm((BLOC - MEP.LIGNE_UPGRADE) / 2); // centre la ligne de 0,8cm dans le BLOC de 1,5cm
  for (let l = 0; l < nbLignesHaut; l++) {
    const cellules = upgradesValides.slice(l * PAR_LIGNE_HAUT, (l + 1) * PAR_LIGNE_HAUT);
    const ligne = ligneLargeurFixe([cellules[0], cellules[1] || { text: '' }], [8, 8], MEP.LIGNE_UPGRADE);
    blocs.push(celluleLargeurFixe({ ...ligne, margin: [0, margeCentrage, 0, 0] }, largeurCm, BLOC));
  }

  return { blocsCentraux: blocs, upgradesBas: upgradesValides.slice(nbLignesHaut * PAR_LIGNE_HAUT) };
}

const LAYOUT_SANS_PADDING = {
  hLineWidth: () => 0,
  vLineWidth: () => 0,
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

const LAYOUT_BORDURE_EXTERIEURE = {
  hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 1 : 0),
  vLineWidth: (i, node) => (i === 0 || i === node.table.widths.length ? 1 : 0),
  hLineColor: () => 'black',
  vLineColor: () => 'black',
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

/**
 * Layout du tableau pilote : pourtour extérieur + lignes internes de la case
 * stats/actions, dessinées en UNE SEULE FOIS par ce tableau (et non par les
 * mini-tableaux stat/action empilés eux-mêmes). Avant, chaque mini-tableau
 * ("Haut"/"Bas") dessinait sa propre bordure partielle, et la "couture"
 * entre les deux (ou avec le pourtour du tableau pilote) pouvait laisser un
 * petit trou / décalage. En centralisant tout ici, il n'y a plus qu'une
 * seule entité responsable de chaque ligne -> plus de couture possible.
 *  - lignes horizontales i=1 et i=2 : haut et bas de la case stats/actions
 *    (en-tête = index0, stats/zone centrale/actions = index1, upgrades = index2+)
 *  - lignes verticales i=1 et i=17 : droite des stats, gauche des actions
 */
const LAYOUT_BORDURE_PILOTE = {
    hLineWidth: (i, node) => (i === 0 || i === 1 || i === node.table.body.length ? 1 : 0),
    vLineWidth: (i, node) => (i === 0 || i === 1 || i === 17 || i === node.table.widths.length ? 1 : 0),
  hLineColor: () => 'black',
  vLineColor: () => 'black',
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

function ligneLargeurFixe(cellules, largeursCm, hauteurCm) {
  return {
    table: {
      widths: largeursCm.map(cm),
      heights: hauteurCm !== undefined ? [cm(hauteurCm)] : undefined,
      body: [cellules],
    },
    layout: LAYOUT_SANS_PADDING,
  };
}
function celluleLargeurFixe(contenu, largeurCm, hauteurCm) {
  return ligneLargeurFixe([contenu], [largeurCm], hauteurCm);
}
/**
 * Layout à bordures "à la carte" : permet de dessiner uniquement certains
 * côtés (haut/bas/gauche/droite), utile quand deux mini-tableaux empilés ou
 * juxtaposés ne doivent PAS chacun redessiner une bordure sur le côté qui
 * les sépare (ce qui créerait une ligne parasite / un doublon).
 */
function creerLayoutBordurePartielle({ haut = true, bas = true, gauche = true, droite = true } = {}) {
  return {
    hLineWidth: (i, node) => {
      if (i === 0) return haut ? 1 : 0;
      if (i === node.table.body.length) return bas ? 1 : 0;
      return 0;
    },
    vLineWidth: (i, node) => {
      if (i === 0) return gauche ? 1 : 0;
      if (i === node.table.widths.length) return droite ? 1 : 0;
      return 0;
    },
    hLineColor: () => 'black',
    vLineColor: () => 'black',
    paddingLeft: () => 0,
    paddingRight: () => 0,
    paddingTop: () => 0,
    paddingBottom: () => 0,
  };
}

function celluleEmpileeLargeurFixe(items, largeurCm, hauteurUniteCm, bordures) {
  return {
    table: {
      widths: [cm(largeurCm)],
      heights: items.map(() => cm(hauteurUniteCm)),
      body: items.map((it) => [it]),
    },
    layout: bordures ? creerLayoutBordurePartielle(bordures) : LAYOUT_BORDURE_EXTERIEURE,
  };
}

function buildPilotTable(x) {
  getPilotData(x);
  const pid = pilotdata[x][0];
  const sid = pilots[pid]['shipId'];
  const cid = ships[sid]['chassis'];

  const factionChemin = `img/${pilots[pid]['faction']}mini.png`;
  cheminsImagesPilot.push(factionChemin);

  const { texts: chassisTexts, from: chassisFrom } = computeChassisTexts(cid, language);

  let actionsArray = buildPilotActionsArray(x);

  const context = { chassisTexts, chassisFrom, actionsArray, droidEquipped: false };
  const upgradeCells = [];
  for (let i = 0; i < pilotdata[x].length - 1; i++) {
    const uid = pilotdata[x][i + 1];
    upgradeCells.push(buildUpgradeCell(uid, x, context));
  }
  actionsArray = context.actionsArray;
  actionsArray = applyDroidOverride(actionsArray, context.droidEquipped);
  console.log(`[diagnostic] Pilote index ${x} (pid=${pid}) : actionsArray =`, JSON.stringify(actionsArray));
  if (actionsArray.length > MEP.NB_CASES) {
    console.warn(
      `[buildPilotTable] pilote index ${x} : ${actionsArray.length} actions à afficher mais seulement ${MEP.NB_CASES} emplacements disponibles.`
    );
  }

  // -- Charges/force du pilote : maintenant placés APRES le nom du pilote / nom du vaisseau
  const pilotForceIcons = Array.from({ length: pilots[pid]['force'] }, () => ({
    image: 'img/forcestat.png',
    width: cm(MEP.ICONE_CHARGE_FORCE),
  }));
  const pilotChargeIcons = buildChargeIcons(pilots[pid]['charge']);
  let pilotChargeEvolutionIcon = null;
  if (pilots[pid]['charge'][1] === '+') pilotChargeEvolutionIcon = { image: 'img/chargeplus.png', width: cm(0.3) };
  if (pilots[pid]['charge'][1] === '-') pilotChargeEvolutionIcon = { image: 'img/chargeminus.png', width: cm(0.3) };

  // -- Nom + vaisseau ensemble dans un `text` inline (bon alignement sur la ligne
  // de base malgré des tailles de police différentes), puis un espaceur `*` qui
  // pousse les icônes de charge/force tout à droite de la colonne.
  const nomEtVaisseau = {
    columns: [
      {
        text: [
          { text: pilots[pid]['name_' + language] + '  ', style: 'pilotName' },
          { text: ships[sid]['name'], style: 'shipName' },
        ],
        width: 'auto',
      },
      { text: '', width: '*' },
      ...pilotChargeIcons,
      ...pilotForceIcons,
    ],
    verticalAlignment: 'center',
  };

  const statsList = buildStatsList(sid);
  const { blocsCentraux, upgradesBas } = buildZoneCentrale(
    pilots[pid]['ability_' + language],
    chassisTexts,
    upgradeCells
  );

  const widths = [...Array(17).fill(cm(1)), cm(2)];

  const body = [];

  body.push([
    { image: factionChemin, fit: [cm(0.8), cm(0.8)], alignment: 'center', verticalAlignment: 'center' },
    { text: String(pilots[pid]['skill']), alignment: 'center', verticalAlignment: 'center', style: 'pskill' },
    { ...nomEtVaisseau, colSpan: 15 },
    ...Array(14).fill({}),
    { text: String(pilots[pid]['points']), alignment: 'center', verticalAlignment: 'center', style: 'cost' },
  ]);

  const sansBordure = { haut: false, bas: false, gauche: false, droite: false }; // bordures dessinées par LAYOUT_BORDURE_PILOTE
  // Colonne stats (1cm) et colonne actions (2cm) : MEP.NB_CASES cases empilées chacune.
  const indicesCases = Array.from({ length: MEP.NB_CASES }, (_, i) => i);
  const statBlock = celluleEmpileeLargeurFixe(
    indicesCases.map((i) => buildSingleStatCell(statsList[i])),
    1,
    MEP.CASE_STAT,
    sansBordure
  );
  const actionBlock = celluleEmpileeLargeurFixe(
    indicesCases.map((i) => buildSingleActionCell(actionsArray[i])),
    2,
    MEP.CASE_STAT,
    sansBordure
  );

  // Zone centrale : UNE seule cellule de 16 colonnes, dont le contenu est
  // empilé depuis le haut -> pas de trou si compétence/chassis sont vides.
  const zoneCentrale =
    blocsCentraux.length > 0 ? { stack: blocsCentraux, colSpan: 16 } : { text: '', colSpan: 16 };

  body.push([statBlock, zoneCentrale, ...Array(15).fill({}), actionBlock]);

  const heights = [cm(MEP.ENTETE), cm(HAUTEUR_ZONE_CENTRALE())];

    for (let i = 0; i < upgradesBas.length; i += 3) {
      const ligne = ligneUpgrades(upgradesBas.slice(i, i + 3).map(alignerUpgradeAGauche), [6.33, 6.33, 6.34], MEP.LIGNE_UPGRADE);
      body.push([
        {
          // 1re ligne d'upgrades : on y ajoute les traits sous les boîtes stats et actions
          stack: i === 0 ? [traitsSousBoitesStatsActions(), ligne] : [ligne],
          colSpan: 18,
        },
        ...Array(17).fill({}),
      ]);
      heights.push(cm(MEP.LIGNE_UPGRADE));
    }

  // `unbreakable` : pdfmake n'a pas le droit de couper ce bloc entre deux
  // pages ; s'il ne tient pas dans la place restante, il passe en entier
  // sur la page suivante.
  return {
    stack: [
      {
        table: { widths, heights, body },
        layout: LAYOUT_BORDURE_PILOTE,
      },
    ],
    unbreakable: true,
    margin: [0, 0, 0, cm(MEP.ESPACE_TABLES)],
  };
}

// =====================================================================
// REMOTES — à coller dans print_squad_pdfmake.js, juste APRÈS la fonction
// buildPilotTable(x) (et avant la section "8. LISTE DES UPGRADES").
// =====================================================================

/**
 * Nombre de remotes de l'escadron.
 * remotex = ["id", "qté", "id", "qté", ...] ; vaut [""] ou [] quand le hash
 * ne contient aucun remote (dans ce cas il y a 0 remote, pas 0,5 !).
 */
function nbRemotes() {
  return remotex.length >= 2 ? Math.floor(remotex.length / 2) : 0;
}

/**
 * Icônes de charge (jaune ou rouge) suivies de l'icône + / - si la charge
 * évolue. `charge` = [nombre, couleur, évolution], comme dans les JSON
 * (pilots.json, upgrades.json, remotes.json).
 */
function buildChargeIcons(charge) {
  if (!charge) return [];
  const nb = Number(charge[0]) || 0;
  const chemin =
    charge[1] === 'red' ? 'img/chargestatRed.png' : charge[1] === 'yellow' ? 'img/chargestat.png' : null;
  if (nb === 0 || !chemin) return [];

  const icones = Array.from({ length: nb }, () => ({ image: chemin, width: cm(MEP.ICONE_CHARGE_FORCE) }));
  if (charge[2] === '+') icones.push({ image: 'img/chargeplus.png', width: cm(0.3) });
  if (charge[2] === '-') icones.push({ image: 'img/chargeminus.png', width: cm(0.3) });
  return icones;
}

/** Code de stat dans remotes.json -> icône + style (mêmes images que displayRemote). */
const STATS_REMOTE = {
  At: { chemin: 'img/attackF.png', style: 'attackText' },
  Ag: { chemin: 'img/agility.png', style: 'agilityText' },
  Hu: { chemin: 'img/hull.png', style: 'hullText' },
  Sh: { chemin: 'img/shield.png', style: 'shieldText' },
};

/** Liste des stats d'un remote, au format attendu par buildSingleStatCell(). */
function buildRemoteStatsList(rid) {
  return (remotes[rid]['stats'] || [])
    .filter(([code]) => STATS_REMOTE[code])
    .map(([code, valeur]) => ({ valeur, ...STATS_REMOTE[code] }));
}

/**
 * Tableau PDF d'un remote (même grille de 18 colonnes que les pilotes, donc
 * même largeur et mêmes bordures).
 *   ligne 1 : (vide) | initiative | nom + charges (15 col.) | coût x quantité
 *   ligne 2 : colonne de stats | zone centrale (17 col.) : capacité puis chassis
 * Pas de faction, pas d'actions, pas d'upgrades : la zone centrale occupe
 * donc toute la largeur restante (18cm).
 */
function buildRemoteTable(x) {
  getRemoteData(x);
  const rid = remotedata[x][0];
  const rqty = remotedata[x][1];
  const remote = remotes[rid];

  // Texte de chassis : un remote n'a qu'un seul effet (effect1), comme dans displayRemote()
  const chassisRemote = chassis[remote['chassis']];
  const chassisTexts = {
    chs1: chassisRemote ? chassisRemote['name_'+language] + ' : '+chassisRemote['effect1_' + language] || '' : '',
    chs2: '',
    chs3: '',
  };

  const nomEtCharges = {
    columns: [
      { text: remote['name_' + language], style: 'pilotName', width: 'auto' },
      { text: '', width: '*' },
      ...buildChargeIcons(remote['charge']),
    ],
    verticalAlignment: 'center',
  };

  // Colonne de stats (1cm), MEP.NB_CASES cases empilées
  const statsList = buildRemoteStatsList(rid);
  const sansBordure = { haut: false, bas: false, gauche: false, droite: false }; // bordures dessinées par LAYOUT_BORDURE_PILOTE
  const indicesCases = Array.from({ length: MEP.NB_CASES }, (_, i) => i);
  const statBlock = celluleEmpileeLargeurFixe(
    indicesCases.map((i) => buildSingleStatCell(statsList[i])),
    1,
    MEP.CASE_STAT,
    sansBordure
  );

  // Zone centrale sur 18cm (colonnes 1 à 17 : 16 x 1cm + 2cm), sans upgrades
  const { blocsCentraux } = buildZoneCentrale(remote['ability_' + language], chassisTexts, [], 18);

  const widths = [...Array(17).fill(cm(1)), cm(2)];
  const body = [
    [
      { text: '' }, // colonne 0 vide : là où les pilotes ont l'icône de faction
      { text: String(remote['skill'] ?? ''), alignment: 'center', verticalAlignment: 'center', style: 'pskill' },
      { ...nomEtCharges, colSpan: 15 },
      ...Array(14).fill({}),
      { text: `${remote['points']}×${rqty}`, alignment: 'center', verticalAlignment: 'center', style: 'cost' },
    ],
    [
      statBlock,
      blocsCentraux.length > 0 ? { stack: blocsCentraux, colSpan: 17 } : { text: '', colSpan: 17 },
      ...Array(16).fill({}),
    ],
  ];

  return {
    stack: [
      {
        table: { widths, heights: [cm(MEP.ENTETE), cm(HAUTEUR_ZONE_CENTRALE())], body },
        layout: LAYOUT_BORDURE_PILOTE,
      },
    ],
    unbreakable: true,
    margin: [0, 0, 0, cm(MEP.ESPACE_TABLES)],
  };
}

/**
 * Deux traits horizontaux, uniquement sous la boîte stats (colonne 0) et sous
 * la boîte actions (dernière colonne). À placer tout en haut de la 1re ligne
 * d'upgrades du bas, dans buildPilotTable (voir les explications).
 * Les +2 / +1.5 / +3 compensent l'épaisseur des traits verticaux que pdfmake
 * ajoute à la largeur du tableau ; si un trait dépasse ou s'arrête d'un
 * poil, ajuste ces petites valeurs.
 */
function traitsSousBoitesStatsActions() {
  return {
    canvas: [
      { type: 'line', x1: 0, y1: 0, x2: cm(1) + 1, y2: 0, lineWidth: 1, lineColor: 'black' },
      { type: 'line', x1: cm(17) + 1.5, y1: 0, x2: cm(19) + 3, y2: 0, lineWidth: 1, lineColor: 'black' },
    ],
  };
}


// ---------------------------------------------------------------------
// 8. LISTE DES UPGRADES ET LEUR EFFET (page supplémentaire après l'escadron)
// ---------------------------------------------------------------------
/**
 * Reproduit la partie "upgrades" de addHTMLandCSSforDialsAndBases() (les
 * dials/bases sont traités séparément, pas encore implémentés ici).
 * Pour chaque pilote de l'escadron : son nom, puis pour chaque upgrade
 * équipée, son nom en gras + son slot entre parenthèses + son texte d'effet
 * (avec les icônes de la police XWingIcons comme partout ailleurs).
 */
function buildUpgradeDescriptionsContent() {
  const blocs = [];

    for (let j = 0; j < pilotx.length; j++){
    const pid = pilotdata[j][0];
    const lignesUpgrades = [];

    if (pilotdata[j].length > 1) {
      for (let k = 1; k < pilotdata[j].length; k++) {
        const uid = pilotdata[j][k];
        const upg = upgrades[uid];
        lignesUpgrades.push({
          text: [
            { text: upg['name_' + language], bold: true },
            { text: ` (${upg['slot']}) - ` },
            ...parseHtmlToPdfmakeText(upg['effect_' + language]),
          ],
          style: 'upgradeDescLine',
        });
      }
    }

    blocs.push({
      stack: [{ text: pilots[pid]['name_' + language], style: 'upgradeDescPilotName' }, ...lignesUpgrades],
      margin: [0, 0, 0, cm(0.5)],
    });
  }

  return blocs;
}

// ---------------------------------------------------------------------
// 9. DIALS (cadrans de manoeuvre) — page supplémentaire après les upgrades
// ---------------------------------------------------------------------
/** Découpe un tableau en sous-tableaux de taille fixe (pour aligner des images par rangées). */
function decouperEnLignes(tableau, tailleParLigne) {
  const lignes = [];
  for (let i = 0; i < tableau.length; i += tailleParLigne) {
    lignes.push(tableau.slice(i, i + tailleParLigne));
  }
  return lignes;
}

/** Hauteur d'impression des dials, en cm. Modifie cette valeur pour les agrandir/réduire. */
let HAUTEUR_DIALS_CM = 4.3;
/** Nombre de dials affichés côte à côte avant de passer à la ligne suivante. */
let DIALS_PAR_LIGNE = 4;

/** Chemins des images de dials utilisées, à fusionner avec les autres cheminsImagesX avant preloadImages(). */
let cheminsImagesDials = [];

/**
 * Reproduit la partie "dials" de addHTMLandCSSforDialsAndBases() : une image
 * par vaisseau coché (elementsToPrintArray[3], rempli par print_squad.js),
 * chacune imprimée à la hauteur HAUTEUR_DIALS_CM, alignées horizontalement
 * par rangées de DIALS_PAR_LIGNE (retour à la ligne automatique au-delà).
 *
 * On utilise `fit` (et non `height` seul) pour préserver les proportions de
 * l'image : `height` seul ne les conserve PAS dans pdfmake (la largeur est
 * alors étirée pour remplir tout l'espace disponible, d'où la déformation).
 * `fit: [largeurMax, hauteurMax]` redimensionne en gardant les proportions,
 * en restant sous CES DEUX limites. Comme largeurMax est très généreuse
 * (18cm, bien plus que nécessaire pour un dial), c'est HAUTEUR_DIALS_CM qui
 * détermine en pratique la taille finale, tant que l'image n'est pas
 * anormalement large par rapport à sa hauteur.
 */
function buildDialsContent() {
  if (typeof elementsToPrintArray === 'undefined' || elementsToPrintArray[3].length === 0) return [];

  const images = elementsToPrintArray[3].map((shipId) => {
    const chemin = `img/dial/${shipId}.png`;
    cheminsImagesDials.push(chemin);
    return { image: chemin, fit: [cm(18), cm(HAUTEUR_DIALS_CM)], width: 'auto' };
  });

  const lignes = decouperEnLignes(images, DIALS_PAR_LIGNE);
  return lignes.map((ligne) => ({
    columns: ligne,
    columnGap: 10,
    margin: [0, 0, 0, cm(0.3)],
  }));
}

// ---------------------------------------------------------------------
// 10. BASES (empreintes au sol) — à la suite des dials
// ---------------------------------------------------------------------
/** Largeur d'impression des bases selon leur taille de jeu (mêmes valeurs que l'ancien CSS .large/.medium/.small). */
const LARGEURS_BASES_CM = { large: 7.2, medium: 5.4, small: 3.4, remote : 3.4 };
/** Nombre de bases affichées côte à côte avant de passer à la ligne suivante.
 * Valeur prudente : avec 2, même 2 bases "large" (7,2cm chacune = 14,4cm)
 * tiennent toujours sur la largeur de page (~19cm). Avec 3, ça déborderait
 * si les 3 étaient "large" (21,6cm) - à n'augmenter que si tu sais que tes
 * combinaisons de tailles ne poseront pas ce cas. */
let BASES_PAR_LIGNE = 2;

/** Chemins des images de bases utilisées, à fusionner avec les autres cheminsImagesX avant preloadImages(). */
let cheminsImagesBases = [];

/**
 * Reproduit la partie "bases" de addHTMLandCSSforDialsAndBases() : une image
 * par vaisseau coché (elementsToPrintArray[2], rempli par print_squad.js -
 * un tableau de 8 entrées, chacune [] si non cochée ou [shipId, taille] si
 * cochée), alignées horizontalement par rangées de BASES_PAR_LIGNE.
 */
function buildBasesContent() {
  if (typeof elementsToPrintArray === 'undefined') return [];

  const basesChoisies = elementsToPrintArray[2].filter((entree) => entree.length > 0);
  if (basesChoisies.length === 0) return [];

  const images = basesChoisies.map(([shipId, taille]) => {
    const chemin = `img/pilots/base/${shipId}.png`;
    cheminsImagesBases.push(chemin);
    const largeurCm = LARGEURS_BASES_CM[taille] || LARGEURS_BASES_CM.small;
    return { image: chemin, width: cm(largeurCm) };
  });

  const lignes = decouperEnLignes(images, BASES_PAR_LIGNE);
  return lignes.map((ligne) => ({
    columns: ligne,
    columnGap: 10,
    margin: [0, 0, 0, cm(0.3)],
  }));
}

// ---------------------------------------------------------------------
// 7. ORCHESTRATION
// ---------------------------------------------------------------------
async function buildFullDocDefinitionFromApp() {
  await getIndexesFromHash();
  language = indexes[indexes.length - 1];
  lID = indexes[0];
  testListValidity();

    const content = [buildLeaderTable()];
    for (let k = 0; k < pilotx.length; k++) {
      content.push(buildPilotTable(k));
    }
    for (let k = 0; k < nbRemotes(); k++) {
      content.push(buildRemoteTable(k));
    }

  // Page(s) "liste des upgrades" : uniquement si la case correspondante est
  // cochée dans la popup d'impression (elementsToPrintArray[1], variable
  // globale définie dans print_squad.js).
  if (typeof elementsToPrintArray !== 'undefined' && elementsToPrintArray[1] === true) {
    const blocsUpgrades = buildUpgradeDescriptionsContent();
    if (blocsUpgrades.length > 0) {
      blocsUpgrades[0].pageBreak = 'before'; // saut de page avant cette section
      content.push(...blocsUpgrades);
    }
  }

  // Dials : à la suite des upgrades, SANS saut de page (juste un espacement
  // de paragraphe) - indépendant de la case "upgrades", un dial peut être
  // imprimé même si la case upgrades n'est pas cochée.
  if (typeof elementsToPrintArray !== 'undefined' && elementsToPrintArray[3].length > 0) {
    const blocsDials = buildDialsContent();
    if (blocsDials.length > 0) {
      blocsDials[0].margin = [0, cm(0.5), 0, cm(0.3)]; // espace avant le 1er dial, comme un nouveau paragraphe
      content.push(...blocsDials);
    }
  }

  // Bases : à la suite des dials, indépendant des autres cases à cocher.
  if (typeof elementsToPrintArray !== 'undefined' && elementsToPrintArray[2].some((e) => e.length > 0)) {
    const blocsBases = buildBasesContent();
    if (blocsBases.length > 0) {
      blocsBases[0].margin = [0, cm(0.5), 0, cm(0.3)];
      content.push(...blocsBases);
    }
  }

  return {
    pageSize: 'A4',
    pageMargins: [
      cm(MEP.MARGE_PAGE_COTES),
      cm(MEP.MARGE_PAGE_HAUT_BAS),
      cm(MEP.MARGE_PAGE_COTES),
      cm(MEP.MARGE_PAGE_HAUT_BAS),
    ],
    content,
    styles: {
      leaderName: { fontSize: 16, bold: true },
      competenceText: { fontSize: 8, italics: true },
      pilotName: { fontSize: 14, bold: true },
      shipName: { fontSize: 11 },
      pskill: { fontSize: 15, bold: true, color: 'orange' },
      cost: { fontSize: 15, bold: true, color: 'red' },
      statsBox: { fontSize: 9, bold: true },
      actionsBox: { fontSize: 8 },
      abilityDescription: { fontSize: 8 },
      upgradeName: { fontSize: 7 },
      chassisText: { fontSize: 8 },
      attackText: { fontSize: 11, bold: true, color: '#d6291d' },
      agilityText: { fontSize: 11, bold: true, color: '#357c15' },
      hullText: { fontSize: 11, bold: true, color: '#d1b92e' },
      shieldText: { fontSize: 11, bold: true, color: '#3f1dd6' },
      upgradeDescPilotName: { fontSize: 13, bold: true, margin: [0, 0, 0, 3] },
      upgradeDescLine: { fontSize: 10, margin: [0, 0, 0, 2] },
    },
  };
}

async function genererPdfDepuisApp() {
  await chargerPoliceXWingIcons();
  const docDefinition = await buildFullDocDefinitionFromApp();
  const cheminsUniques = [
    ...new Set([
      ...cheminsImagesLeader,
      ...cheminsImagesActions,
      ...cheminsImagesPilot,
      ...cheminsImagesStats,
      ...cheminsImagesUpgrades,
      ...cheminsImagesGen,
      ...cheminsImagesDials,
      ...cheminsImagesBases,
    ]),
  ];
  const imagesBase64 = await preloadImages(cheminsUniques);

  function nettoyerImagesManquantes(node) {
    if (Array.isArray(node)) {
      return node.map(nettoyerImagesManquantes);
    }
    if (node && typeof node === 'object') {
      if (typeof node.image === 'string') {
        if (imagesBase64[node.image]) {
          return { ...node, image: imagesBase64[node.image] };
        }
        console.warn(`[genererPdfDepuisApp] Image manquante, retirée du PDF : "${node.image}"`);
        return { text: '' };
      }
      const clone = {};
      for (const cle of Object.keys(node)) {
        clone[cle] = nettoyerImagesManquantes(node[cle]);
      }
      return clone;
    }
    return node;
  }

  const docDefinitionResolved = nettoyerImagesManquantes(docDefinition);

  pdfMake.createPdf(docDefinitionResolved).download(
    leaders[lID]['leadername_' + language] + hash + '.pdf'
  );
}

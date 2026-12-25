
let requestURLships = "https://raw.githubusercontent.com/Immelman51/xwunited/main/ships.json";
let requestURLchassis = "https://raw.githubusercontent.com/Immelman51/xwunited/main/chassis.json";
let requestURLpilots = "https://raw.githubusercontent.com/Immelman51/xwunited/main/pilots.json";
let requestURLupgrades = "https://raw.githubusercontent.com/Immelman51/xwunited/main/upgrades.json";
let requestURLremotes = "https://raw.githubusercontent.com/Immelman51/xwunited/main/remotes.json";


let ships, chassis, pilots, upgrades, remotes;

async function fetchData(url) {
    console.log("Tentative de chargement depuis :", url);
    let response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status} (${url})`);
    }
    
    const text = await response.text();
    try {
            return JSON.parse(text);
        } catch (e) {
            console.error(`JSON invalide dans ${url} :`, e.message);
            console.log("Début de la réponse :", text.slice(0, 300));
            throw e;
        }
    }

(async () => {
    try {
        console.log("Début du chargement...");
        ships = await fetchData(requestURLships);
        chassis = await fetchData(requestURLchassis);
        pilots = await fetchData(requestURLpilots);
        upgrades = await fetchData(requestURLupgrades);
        remotes = await fetchData(requestURLremotes);
        
        console.log(ships);
        console.log(chassis);
        console.log(pilots);
        console.log(upgrades);
        console.log(remotes)

        // Vous pouvez maintenant utiliser les variables ships, chassis, pilots, et upgrades ici ou dans d'autres fonctions
    } catch (error) {
        console.error("Failed to fetch data: ", error);
    }
})();

// Vous pouvez également accéder aux variables ships, chassis, pilots, et upgrades ici après que les données ont été chargées




let shipquantity = -1; //compteur qui ne sert pas à compter mais à numéroter les id des menus
let remotequantity = -1; //compteur qui ne sert pas à compter mais à numéroter les id des menus remote
 let ship_available = [];
let remote_available = [0];
 let listValidity = true;
 let ship_selected_list = ["","","","","","","",""]; // Dans ce tableau, on va stocker la valeur sélectée de chaque menu_ship
 let pilot_id_available =[];
 let factionno1 = "";
 let factionno2 = "";
 let factionno3 = "";
 let totalcostvalue = 0;
 let logisticEquipped = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
 let talentEquipped = [0,0,0,0,0,0,0,0];
 let sumLogisticEquipped = 0;
 

 //let pilot_selected_list = ["","","","","","","",""]; // Dans ce tableau, on va stocker la valeur sélectée de chaque menu_pilot
 let pilot_list = [{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0}]; //Dans ce tableau, on stocker les objets pilotes
 let pilot_objects = [[],[],[],[],[],[],[],[]]; //va contenir tous les objets pilotes disponibles pour chaque ligne
 let upgrades_Type = [[],[],[],[],[],[],[],[]]; //va contenir tous les slots pour chaque pilote
 let upgrades_Objects= [[],[],[],[],[],[],[],[]]; // va contenir la liste des contenus des menus slots mais sous forme d'objet
 let upgrades_Objects_Val= [[],[],[],[],[],[],[],[]]; // va contenir la liste des contenus des menus slots après validation mais sous forme d'objet
 //let upgradesSelected = [[],[],[],[],[],[],[],[]]; //va contenir les nom des upgrades sélectionnées
 let upgradesSelected_Objects = [[],[],[],[],[],[],[],[]]; //va contenir les objets des upgrades sélectionnées (si rien n'est sélectionné, alors la valeur est -1)
let remoteSelected_Objects = [[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0]] ; // va contenir les objets des remotes sélectionnées
 let y= "0"; //valeur qui indique l'index du pilote modifié
 let z= "0"; //valeur qui indique l'index dans le menu de l'élément sélectionné
let x= "0"; //valeur qui indique l'index du menu d'amélioration sélectionné (sloty_x)
let Ry= "0"; //valeur qui indique l'index de la remote modifiée
let Rx= "0"; //valeur qui indique l'index du menu sélectionné : "1" pour le type de remote, "2" pour le nombre de remote
let Rz= "0"; // valeur qui indique l'index dans le menu de l'élément sélectionné
 let restrict = false;
let restricted_List = [[0],[1],[2],[3],[4],[5],[6],[7],[8],[9]]; //va contenir les noms des upgrades (8 premiers sous tableaux) et pilotes uniques (9eme sous tableau), la 10 ème table contiendra des éléments soumis à certaines fonctions comme solitary.
let chassis_selected = [[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]]; //va contenir les chassis du pilote (2 chassis max)
let shipObject_available = []; //comme ship_available, mais contient les objets au lieu des noms
let remoteObject_available = []; //va contenir tous les objets remotes disponibles
let hash = "";
let faction_hash = "";
const logisticCounter = document.getElementById("logisticCounter");

let solitary_field = null; //useful for listening upgrades with the solitary restriction (cf solitary())
let solitary_Listen_Function = null;


function populateMenu(menuId, options) {//fonction qui permet de remplir un menu avec un tableau d'options
    const menu = document.getElementById(menuId);
    menu.innerHTML="";
    options.forEach(option => {
        const optionElement = document.createElement("option");
        optionElement.textContent = option;
        menu.appendChild(optionElement);
    });
}

function factionnameget() {//permet d'afficher les logos de faction et leur nom
    factionno1 = document.querySelector(".faction1").textContent;
    factionno2 = document.querySelector(".faction2").textContent;
    factionno3 = document.querySelector(".faction3").textContent;
    if (factionno1 === "") {
        factionno1 = "nofaction"
    };
    if (factionno2 === "") {
        factionno2 = "nofaction"
    };
    if (factionno3 === "") {
        factionno3 = "nofaction"
    };
}

function select_ship_list() {//permet de remplir la liste des vaisseaux disponibles

    factionnameget();
    
    ship_available = ["<Select Ship>"];
    shipObject_available = [];
    for (let i = 0; i < ships.length; i++) {
        if (ships[i]["factions"].includes(factionno1) || ships[i]["factions"].includes(factionno2) || ships[i]["factions"].includes(factionno3)) {
        ship_available.push(ships[i]["name"]) ;
        shipObject_available.push(ships[i]);
        }
       
        };
        
}
function select_remote_list() { //permet de remplir la liste des remotes disponibles (remotes_available)
    factionnameget();
    
    remote_available = ["<Select Remote>"];
    remoteObject_available = [0]; //We initialize it with a value at index 0 to match the remote_available table which has a <Select Remote> at index 0
    for (let i = 0; i< remotes.length; i++) {
        if (remotes[i]["factions"].includes(factionno1) || remotes[i]["factions"].includes(factionno2) || remotes[i]["factions"].includes(factionno3)) {
            remote_available.push(remotes[i]["name_"+language]) ;
            remoteObject_available.push(remotes[i]);
            }
           
            };
    }

function select_remoteQuantity_List() { //permet de remettre à Rz=0 le menu remQuantity
    const menuquantity = document.getElementById('menu_remQuantity_'+Ry);
    let quantityList = ['<Select Quantity>'];
    for (j=0; j<remoteSelected_Objects[Ry][0]["max_per_squad"];j++){
        quantityList.push(j+1); // quantityList becomes ['<Select Quantity>',1,2,3....8] if max_per_squad=8.
    }
    populateMenu('menu_remQuantity_'+Ry,quantityList);
    menuquantity.selectedIndex = 0;
}

function removeElementsByClass(classname) {//permet de supprimer tous les éléments qui possèdent la class "new". Utile lorsqu'on change de leader
            // Get all elements with the specified class name
            const elements = document.getElementsByClassName(classname);
        
            // Convert HTMLCollection to array for easier manipulation
            const elementsArray = Array.from(elements);
        
            // Remove each element from its parent node
            elementsArray.forEach(element => {
                element.parentNode.removeChild(element);
            });
            
}       

function select_pilot_list(){ //permet de remplir la liste des pilotes disponibles correspondant au vaisseau sélectionné
    factionnameget();
    let pilot_available = ["<Select Pilot>"];
    ship_selected_list[x] = document.getElementById("menu_ship_"+ y).value;
    for (let i= 0; i< pilots.length; i++) {
    if ((pilots[i]["faction"]===factionno1 || pilots[i]["faction"]===factionno2 || pilots[i]["faction"]===factionno3) && (pilots[i]["ship"]===ship_selected_list[x])) {
        pilot_available.push(pilots[i]["name_"+language] + ' (' + pilots[i]["points"] + ')' );//on ajoute dans la liste le nom des pilotes avec leur cout
        pilot_objects[y].push(pilots[i]);
   } 
   populateMenu("menu_pilot_" + y, pilot_available);
  
  
}
}

function dataGetFromPilot() { //On prend le pilote et on recopie l'objet pilote dans pilot_list, et on va incrémenter le totalcost
    
    
    pilot_selected_name = document.getElementById("menu_pilot_"+y).value;
    
    skillLvl = document.getElementById("initiative"+y);
    
    totalcount= document.getElementById("totalcost");
    totalcostvalue = 0; //remise à 0 sinon il s'incrémente à chaque saisie de pilote
    
    if (pilot_selected_name ==='<Select Pilot>'){ //if no pilot is selected
        skillLvl.textContent = "";
        pilot_list[y] = {name:"",points:0};
        
    }else{
        pilot_list[y] = pilot_objects[y][z-1];
        skillLvl.textContent = "*I"+pilot_list[y]["skill"]+"*"; //we display the initiative and the force fo the pilot selected
        if (pilot_list[y]['force']>0){
            skillLvl.textContent = skillLvl.textContent + " #F"+pilot_list[y]['force']+"#";
        }
    }
       
    for (j=0; j<8 ;j++) {
            totalcostvalue = totalcostvalue + pilot_list[j]["points"];
        };
        totalcount.textContent = totalcostvalue;
        return

    }

    
function displayslots(yy) { //crée les menus de slot et contient l'écoute des "modification" des slots. Les éléments s'affichent masqués par défaut, mais peuvent être cachés via le bouton upgradeButton dont la fonction est décrite à la fin.
     // Get the parent element
    shipslot = document.getElementById('shipslots'+yy);
     // Clear any existing child elements
     shipslot.innerHTML = '';
      // Create and append new select elements
      let index = 0;
    upgrades_Type[yy] = [];    
    let upgradeButton = document.createElement('button');
        upgradeButton.setAttribute('id','upgradeButton'+yy);
        upgradeButton.setAttribute('class','toggle-button active');
        upgradeButton.setAttribute('type','button');
        upgradeButton.textContent = 'TAL('+0+'/'+pilot_list[yy]["skill"]+') LOG(0)';
        shipslot.appendChild(upgradeButton);
      try{  //permet de supprimer les risques d'erreur lorsqu'il n'y a pas de slots pour le pilote (undefined)
        if  (typeof pilot_list[yy]["slots"][0] === 'undefined') {
            console.log("no display slots");
        }else{
            //if (pilot_selected_list[y]==='<Select Pilot>'){ //if no pilot is selected
            if (pilot_list[y]["name"]===''){ //if no pilot is selected
            return;
            }
        
            for (i = 0 ; i<pilot_list[yy]["slots"].length; i++)  {
        upgrades_Type[yy].push(pilot_list[yy]["slots"][i]);
    slotmenu = document.createElement('select');
    slotmenu.setAttribute('id', 'slot'+yy+"_"+i);
                if((pilot_list[yy]["slots"][i]==="Talent-elite")||(pilot_list[yy]["slots"][i]==="Talent-shooting")||(pilot_list[yy]["slots"][i]==="Talent-piloting")||(pilot_list[yy]["slots"][i]==="Talent-leadership")||(pilot_list[yy]["slots"][i]==="Force-Base")||(pilot_list[yy]["slots"][i]==="Force-Dark")||(pilot_list[yy]["slots"][i]==="Force-Light")){
                    slotmenu.setAttribute('class', 'slotElement'+yy+' '+'talent');//+' '+pilot_list[yy]["slots"][i]);
                }else{
                    slotmenu.setAttribute('class', 'slotElement'+yy);
                }
    shipslot.appendChild(slotmenu);
    slotmenu.addEventListener("input", function(event) {//cette fonction décrit le calcul des mises à jour des points pour le loadout et le cout du pilote
            identifyElement(event);
            check_restricted_List();
            checkUpgradeModifier(event);
            //updateUpgradeCount(y);
            //updateTotalCost();
            displayDescriptionUpgrade(event);
            fillUpgradesSelected(y);
            updateUpgradeCount(y);
           
            })

    slotmenu.addEventListener("mouseover", function(event){
        identifyElement(event);
        displayDescriptionUpgrade(event);
    })    
        index++;  
         }
        } 
    }catch(error){
        console.log("no display slots");
    } 
   
    for (j= 0 ; j<ships[pilot_list[yy]["shipId"]]["slots"].length ; j++) { //on ajoute aussi les slots liés au chassis que l'on va chercher grace au 
        
        upgrades_Type[yy].push(ships[pilot_list[yy]["shipId"]]["slots"][j]);
        slotmenu = document.createElement('select');
        slotmenu.setAttribute('id', 'slot'+yy+"_"+(j+index));
        slotmenu.setAttribute('class', 'slotElement'+y+' '+ships[pilot_list[yy]["shipId"]]["slots"][j]);
        shipslot.appendChild(slotmenu);

        slotmenu.addEventListener("input", function(event) {//cette faction décrit le calcul des mises à jour des points pour le loadout et le cout du pilote
            identifyElement(event);             
            check_restricted_List();            
            checkUpgradeModifier(event);
            updateUpgradeCount(y);
            updateTotalCost();
           
            displayDescriptionUpgrade(event);
            fillUpgradesSelected(y);
	    
        });
        slotmenu.addEventListener("mouseover", function(event){
            identifyElement(event);
            displayDescriptionUpgrade(event)
        })
       
    }
   
    upgradeButton.addEventListener('click', (event) => { //on va afficher ou masquer les upgrades
        //If a Delete button is clicked, every slotElement number will be reduced by 1, so we need to get the current yy from the button id
        const buttonId = event.target.id;
        const number = buttonId.replace('upgradeButton', '');
        const actualShipslot = document.getElementById('shipslots'+number);

          
        const elements = actualShipslot.querySelectorAll('.slotElement'+number);
        upgradeButton.classList.toggle('active'); //on va changer la couleur bouton
    
        elements.forEach(el => {
            el.classList.toggle('hidden');

        })
        
    })  
   
    

}

function testListValidity() {
    //Test if the pilots talent slots exceed the skill of the pilot (TAL)
    for (k=0;k<shipquantity+1;k++){ 
        if(talentEquipped[k]>pilot_list[k]['skill']){
            listValidity=false;
            return;
        }
    }
   //Test if the number of upgrades equipped points exceed the logistic value of the leader
    if(sumLogisticEquipped>leaders[leaderObjectSelected['leaderid']]["logistic"]){
        listValidity=false;
        return;
    }
    //Test if the cost of all ships exceed 30, the limit for a squad
    if(totalcostvalue>50){
        listValidity=false;
        return;
    }
    //If all test are false, and we avoid all return instructions, then the list is valid
    listValidity=true
}

function fillUpgradesSelected(yy){ //fills the array upgradesSelected_Objects (used when an input of upgrade is made)
    //upgradesSelected[yy] = [];
    upgradesSelected_Objects[yy] = [];
    
    for (let i=0; i<upgrades_Type[y].length ; i++){
        slotM = document.getElementById("slot"+yy+"_"+i);
        //upgradesSelected[yy].push(slotM.value);
        
        if (slotM.selectedIndex>0){
            upgradesSelected_Objects[yy].push(structuredClone(upgrades_Objects_Val[yy][i][slotM.selectedIndex-1])); // We copy the objects by cloning them
        }else{
            upgradesSelected_Objects[yy].push(-1); // if no upgrades is selected (e.g : <Talent>, selectedIndex 0 du menu), we put -1
        }
            
    }
}

function identifyElement(event){ //sloty_x & index z de l'élément sélectionné, ou pilote dans ce cas x=-1. Les Rx/Ry/Rz sont utilisés si un engin distant/remote est sélectionné.
    let slotMe = event.target.id;
    if (slotMe.indexOf("pilot")>0){ //si l'id begins with la chaine "pilot"
        z = event.target.selectedIndex;
        y = Number(slotMe.slice(-1));
        x = -1;
        Rz = -1;
        Ry = -1;
        Rx = -1;
    }else if (slotMe.indexOf("menu_ship")===0){ //si l'id begins with la chaine "menu_ship"
        z = event.target.selectedIndex;
        y = Number(slotMe.slice(-1));
        x = -2;
        Rz = -1;
        Ry = -1;
        Rx = -1;
    }else if (slotMe.indexOf("slot")===0){ //si l'id begins with la chaine "slot"
        z = event.target.selectedIndex;
         // Récupération des coordonnées dans l'id "slotY_X"
        let coordinates = slotMe.substring(4).split("_");
        y = Number(coordinates[0]);
        x = Number(coordinates[1]);
        Rz = -1;
        Ry = -1;
        Rx = -1;
    }else if (slotMe.indexOf("chassis")===0){ //if the id begins with the string "chassis"
        z = 0;
        y = Number(slotMe.slice(-1));
        x = -3;
        Rz = -1;
        Ry = -1;
        Rx = -1;
    }else if (slotMe.indexOf("title")===0){ //if the id begins with the string "title"
        z = 0;
        y = Number(slotMe.slice(-1));
        x = -4;
        Rz = -1;
        Ry = -1;
        Rx = -1;
    }else if (slotMe.indexOf("menu_remote")===0){ //if the id begins with the string "remote"
        z = -1
        y = -1
        x = 0;
        Rz = event.target.selectedIndex;
        Ry = Number(slotMe.slice(-1));
        Rx = 1;
    }else if (slotMe.indexOf("menu_remQuantity")===0){ // if the id begins with the string "remQuantity"
        z = -1
        y = -1
        x = 0;
        Rz = event.target.selectedIndex;
        Ry = Number(slotMe.slice(-1));
        Rx = 2;
    }else if (slotMe.indexOf("remoteChassis")===0){ // if the id begins with the string "remQuantity"
            z = -1
            y = -1
            x = 0;
            Rz = 0;
            Ry = Number(slotMe.slice(-1));
            Rx = -3;
    }
   
}

function updateTotalCost() { //update total cost by adding all the selected pilots pilots points and all the remote selected points.
    
    totalcostvalue = 0 ;
    for (j=0; j<8; j++){
        totalcostvalue = totalcostvalue + pilot_list[j]["points"];
        totalcostvalue = totalcostvalue + remoteSelected_Objects[j][0]["points"]*remoteSelected_Objects[j][1] ; //take the remote cost and multiply it by its quantity
    }
    totalcount= document.getElementById("totalcost");
    totalcount.innerHTML = "TOT<br>"+(50-totalcostvalue);
    //We are going to test the List validity, and if it's unvalid, we add the class unvalid that paints the background in red
    testListValidity();
    if(listValidity===false){
        totalcount.setAttribute("class","count total unvalid");
    }else{ //If it's valid, we remove eventually the unvalid class
        totalcount.setAttribute("class","count total");
    }
}

function updateUpgradeCount(yy) { //update the table logistic_Equipped and talentEquipped and display the sum of all of them in sumLogisiticEquipped. That way, you can keep count of how many uprgade points you have left to equip your squad
    logisticEquipped[yy] = 0;
    sumLogisticEquipped = 0;
    talentEquipped[yy] = 0;
    
    for (j=0; j<upgradesSelected_Objects[yy].length ; j++){
        
        if (typeof upgradesSelected_Objects[yy][j] === "object") {
            if ((upgrades[upgradesSelected_Objects[yy][j]["id"]]["slot"]==="Talent-shooting") || (upgrades[upgradesSelected_Objects[yy][j]["id"]]["slot"]==="Talent-piloting") || (upgrades[upgradesSelected_Objects[yy][j]["id"]]["slot"]==="Talent-leadership") || (upgrades[upgradesSelected_Objects[yy][j]["id"]]["slot"]==="Talent-elite") || (upgrades[upgradesSelected_Objects[yy][j]["id"]]["slot"]==="Talent-special") || (upgrades[upgradesSelected_Objects[yy][j]["id"]]["slot"]==="Force-Base")|| (upgrades[upgradesSelected_Objects[yy][j]["id"]]["slot"]==="Force-Dark")|| (upgrades[upgradesSelected_Objects[yy][j]["id"]]["slot"]==="Force-Light")) { //useful to modify the content of the upgradeButton
                talentEquipped[yy]= talentEquipped[yy] + upgradesSelected_Objects[yy][j]["talent_points"];
                
            }
        logisticEquipped[yy]= logisticEquipped[yy] + upgradesSelected_Objects[yy][j]["points"];
    }
    
    }
    
    updateLogisticCount();
    
    
    //for (j=0; j<shipquantity+1 ; j++){
    //    let upgradeButton = document.getElementById('upgradeButton'+j);
    //    upgradeButton.textContent = 'TAL('+talentEquipped[yy]+'/'+pilot_list[yy]["skill"]+') LOG('+logisticEquipped[j]+')';
    //}
    let upgradeButton = document.getElementById('upgradeButton'+yy);
    upgradeButton.textContent = 'TAL('+talentEquipped[yy]+'/'+pilot_list[yy]["skill"]+') LOG('+logisticEquipped[yy]+')';
    testListValidity();
    
    if(talentEquipped[yy]>pilot_list[yy]["skill"]){
        upgradeButtonClass= upgradeButton.getAttribute('class');
        switch(upgradeButtonClass){
            case 'toggle-button':
                upgradeButton.setAttribute("class","toggle-button unvalid");
                break;
            case 'toggle-button active':
                upgradeButton.setAttribute("class","toggle-button active unvalid");
                break;
            default:
                break;
        }
    }else{
        upgradeButtonClass= upgradeButton.getAttribute('class');
        switch(upgradeButtonClass){
                    case 'toggle-button unvalid':
                    upgradeButton.setAttribute("class","toggle-button");
                    break;
                    case 'toggle-button active unvalid':
                    upgradeButton.setAttribute("class","toggle-button active");
                    break;
                    case 'toggle-button unvalid active':
                    upgradeButton.setAttribute("class","toggle-button active");
                    break;
                    default:
                    break;
        }
    }
   

}

function updateLogisticCount() {
    for (j=0; j<16; j++){
        sumLogisticEquipped = sumLogisticEquipped + logisticEquipped[j];
    }
    let logisticLeaderValue = leaders[leaderObjectSelected['leaderid']]["logistic"];
    logisticCounter.innerHTML = 'LOG<br>'+(logisticLeaderValue-sumLogisticEquipped);
    //We test the list Validity, and if it's not valid, we paint the logistic in red
   
    if(logisticLeaderValue-sumLogisticEquipped<0){
        logisticCounter.setAttribute("class","logistic total unvalid");
    }else{
        logisticCounter.setAttribute("class","logistic total");
    }
}

function testRestriction (yy,tableRestrictions){//va vérifier si les restrictions sont true, et renvoie la valeur restrict=true si c'est bon
  
    let testR = 0;
    let varlist = [];
    let nbr = tableRestrictions[0];
    let list = tableRestrictions[1];
    let target1 = tableRestrictions[2];
    let target2 = tableRestrictions[3];

    switch (list) {
    case 'title':
        varlist.push(pilot_list[yy]["title"]);
        break;
    case 'upgrade':
        varlist = upgrades_Type[yy];
        break;
    case 'base':
        varlist.push(ships[pilot_list[yy]['shipId']]['base']);
        break;
    case 'action' :
        varlist = ships[pilot_list[yy]['shipId']]['actions'];
            
        break;
    case 'ship' :
        varlist.push(ships[pilot_list[yy]['shipId']]['name']);
        break;
    default :
        console.log(tableRestrictions[0] + ' error testRestriction and varlist'); 
        break;
        
    }
   
    for (i=0; i<varlist.length; i++) {
        
        
    if ((JSON.stringify(varlist[i])===JSON.stringify(target1))||(JSON.stringify(varlist[i])===JSON.stringify(target2))) { //Json.stringify allows to compare to arrays together such as the actions arrays. It works as well on strings and values.
        testR++;
    }
    }
    
    if (testR>=nbr){
    restrict = true;
    }else{
    restrict = false;
       
    }

}

function checkUpgRestriction(yy){ //populate les menus slots avec les bonnes upgrades
    for (let i=0; i<upgrades_Objects[yy].length;i++) {
        if (document.getElementById('slot'+yy+'_'+i).getAttribute("disabled")===""){ //si le menu est disabled par exemple à cause d'un auto_equip, on ne va pas repopulate le menu. Si le menu n'est pas disabled, le getAttribute renvoie null au lieu de "".
           
            continue;
        }
        
        upgrades_Objects_Val[yy][i]= []; //on le réinitialise car checkUpgRestriction est exécutée 2 fois (Cf add_ship function)
        
        let slotmenucontent = [];
        let slotmenuobjects = [];
        slotmenucontent.push("<"+upgrades_Type[yy][i]+">");
        
        for (let j=0; j<upgrades_Objects[yy][i].length; j++){
            
            if (upgrades_Objects[yy][i][j]['available']===true){
                switch (upgrades_Objects[yy][i][j]['slot']) {
                    case 'Talent-shooting' :
                    case 'Talent-piloting' :
                    case 'Talent-leadership' :
                    case 'Talent-elite' :
                    case 'Talent-special' :
                    case 'Force-Base' :
                    case 'Force-Dark':
                    case 'Force-Light':
                        slotmenucontent.push(upgrades_Objects[yy][i][j]['name_'+language]+" *"+upgrades_Objects[yy][i][j]['talent_points']+"*");
                        slotmenuobjects.push(upgrades_Objects[yy][i][j]);
                        break;
                    default :    
                        slotmenucontent.push(upgrades_Objects[yy][i][j]['name_'+language]+" ("+upgrades_Objects[yy][i][j]['points']+")");
                        slotmenuobjects.push(upgrades_Objects[yy][i][j]);
                break
                }
            }else{
                
                testRestriction(yy,upgrades_Objects[yy][i][j]['restrictions']);
                
                if (restrict===true) {
                    switch (upgrades_Objects[yy][i][j]['slot']) {
                        case 'Talent-shooting' :
                        case 'Talent-piloting' :
                        case 'Talent-leadership' :
                        case 'Talent-elite' :
                        case 'Talent-special' :
                        case 'Force-Base' :
                        case 'Force-Dark':
                        case 'Force-Light':
                            slotmenucontent.push(upgrades_Objects[yy][i][j]['name_'+language]+" "+upgrades_Objects[yy][i][j]['talent_points']);
                            slotmenuobjects.push(structuredClone(upgrades_Objects[yy][i][j]));
                            break;
                        default :    
                            slotmenucontent.push(upgrades_Objects[yy][i][j]['name_'+language]+" ("+upgrades_Objects[yy][i][j]['points']+")");
                            slotmenuobjects.push(structuredClone(upgrades_Objects[yy][i][j]));
                    break
                    }
            }
            }
            
        }

        upgrades_Objects_Val[yy][i] = slotmenuobjects;
        
        populateMenu('slot'+yy+'_'+i,slotmenucontent);
        
    }
    fillUpgradesSelected(yy)

}

function checkPilotModifier() { //va checker s'il existe des fonctions dans modifier_func du pilote sélectionné et va les executer
    //if (pilot_selected_list[y]==='<Select Pilot>'){ //if no pilot is selected
    if (pilot_list[y]["name"]===''){ //if no pilot is selected
    return;
    }
    
    //if a pilot is selected
    if (pilot_list[y]['modify'] === true){
        for (let m = 0; m<pilot_list[y]['modifier_func'].length ; m++){
            switch (pilot_list[y]['modifier_func'][m][0]) { //on va vérifier le numéro à l'index 0 de chaque table dans modifier_func. Ce numéro indique une fonction à exectuer
                case 0 :
                    break;
                case "auto_equip" : 
                    auto_equip(pilot_list[y]['modifier_func'][m][1], pilot_list[y]['modifier_func'][m][2]);
                    
                    break;
                case "add_slots" :
                    add_slots(pilot_list[y]['modifier_func'][m][1]);
                

                    break;
                case "remove" :
                    also_Occupies(pilot_list[y]['modifier_func'][m][1]); //, pilot_list[y]['modifier_func'][m][2]);
                    break;
                case "also_Occupies" :
                    also_Occupies(pilot_list[y]['modifier_func'][m][1]); //, pilot_list[y]['modifier_func'][m][2]);
                    break;
                case "change_chassis" : //on va ajouter une fonction qui permet de changer le chassis du pilote
                    change_chassis(pilot_list[y]['modifier_func'][m][1],pilot_list[y]['modifier_func'][m][2]);
                    
                    break;
                case "reduce_logistic_cost" : //This function is for J-Type Star Skiff chassis ability 'Luxury Cruiser'. It reduces the logistic cost of upgrade parameter by 1.
                    reduce_logistic_cost(pilot_list[y]['modifier_func'][m][1]);
                    break;
                case "may_remove_slots" :
                    may_remove_slots(pilot_list[y]['modifier_func'][m][1]);
                    break;
                case "add_logistic_points" :
                    add_logistic_points(pilot_list[y]['modifier_func'][m][1]);
                    break;
                default :
                    alert(pilot_list[y]['modifier_func'][m][0]+" is not coded in scriptship.");
                    break;
                   
            }
        }
    }
}

function checkRemoteModifier() { //va checker s'il existe des fonctions dans modifier_func du remote sélectionné et va les executer
    
    if (Rz===0) { //if a remote is not selected
        return;
    }
    
    
    if (remoteSelected_Objects[Ry][0]['modify'] === true){
        for (let m = 0; m<remoteSelected_Objects[Ry][0]['modifier_func'].length ; m++){
            switch (remoteSelected_Objects[Ry][0]['modifier_func'][m][0]) { //on va vérifier le numéro à l'index 0 de chaque table dans modifier_func. Ce numéro indique une fonction à exectuer
                case 0 :
                    break;
               /* case "auto_equip" :
                   auto_equip(pilot_list[y]['modifier_func'][m][1], pilot_list[y]['modifier_func'][m][2]);
                    
                    break;
                case "add_slots" :
                    add_slots(pilot_list[y]['modifier_func'][m][1]);
                

                    break;
                case "remove" :
                    also_Occupies(pilot_list[y]['modifier_func'][m][1]); //, pilot_list[y]['modifier_func'][m][2]);
                    break;
                case "also_Occupies" :
                    also_Occupies(pilot_list[y]['modifier_func'][m][1]); //, pilot_list[y]['modifier_func'][m][2]);
                    break;
                case "change_chassis" : //on va ajouter une fonction qui permet de changer le chassis du pilote
                    change_chassis(pilot_list[y]['modifier_func'][m][1],pilot_list[y]['modifier_func'][m][2]);
                    
                    break;
                case "reduce_logistic_cost" : //This function is for J-Type Star Skiff chassis ability 'Luxury Cruiser'. It reduces the logistic cost of upgrade parameter by 1.
                    reduce_logistic_cost(pilot_list[y]['modifier_func'][m][1]);
                    console.log('checkPilotModifier : modifier_func n°'+5 );
                    break;
                case "may_remove_slots" :
                    may_remove_slots(pilot_list[y]['modifier_func'][m][1]);
                    break*/
                case "add_logistic_points" :
                    add_logistic_points(remoteSelected_Objects[Ry][0]['modifier_func'][m][1]);
                    updateLogisticCount();
                    break;
                default :
                    alert(remoteSelected_Objects[Ry]['modifier_func'][0][m][0]+" is not coded in scriptship.");
                    break;
                   
            }
        }
    }
}

function display_Pilot_Chassis_Title_Points() { //affiche les infos du pilote, du chassis et du titre
    
    
let chassiszone1 = document.getElementById("chassis1"+y);
let chassiszone2 = document.getElementById("chassis2"+y);
let titlezone = document.getElementById("title"+y);
let pointszone = document.getElementById("points"+y);
    
shipSelectedIndex = document.getElementById('menu_ship_'+y).selectedIndex;
shipObjectSelected = shipObject_available[shipSelectedIndex-1];

//if (pilot_selected_list[y]==='<Select Pilot>'){ //if no pilot is selected
    if (pilot_list[y]["name"]===''){ //if no pilot is selected
    chassiszone1.textContent = chassis[shipObjectSelected['chassis'][0]]['name'];
titlezone.textContent = '';
pointszone.textContent = '';
    if (chassis[shipObjectSelected['chassis']].length>1) {
    chassiszone2.textContent = chassis[shipObjectSelected['chassis'][1]]['name_'+language];
    }
return;
}

//then if a pilot is selected
let sID = pilot_list[y]['shipId'];
chassiszone1.textContent = chassis[ships[sID]['chassis'][0]]['name_'+language];
chassis_selected[y][0]=ships[sID]['chassis'][0];
if (ships[sID]['chassis'].length>1) {
    chassiszone2.textContent = chassis[ships[sID]['chassis'][1]]['name_'+language];
    chassis_selected[y][1]=ships[sID]['chassis'][1];
}

let tID = pilot_list[y]['titleID'];

if (tID === 0 || !upgrades[tID]) {
    titlezone.textContent = "";
}else{
titlezone.textContent = upgrades[tID]['name_'+language];
}

pointszone.textContent = pilot_list[y]['points'];
}

function display_remote_Chassis_Points() { //affiche les infos de chassis du remote et son cout (points)

    let chassiszone = document.getElementById("remoteChassis"+Ry);
    let pointszone = document.getElementById("remotePoints"+Ry);
    if (Rz===0){ //if no remote is selected
        chassiszone.textContent = "";
        pointszone.textContent = '';
        return;
    };
    
    const chassisID = remoteSelected_Objects[Ry][0]["chassis"][0];
    chassiszone.textContent = chassis[chassisID]['name_'+language]; //then a remote is selected, we display the name of the chassis ability
    pointszone.textContent = remoteSelected_Objects[Ry][0]['points'] + "*" + remoteSelected_Objects[Ry][1];
}


function checkUpgradeModifier() { //va checker s'il existe une fonction modify liée à l'upgrade, et va lancer les modifs éventuelles type add_slots ou change_stat
   fillUpgradesSelected(y);

   let upgradeID = upgradesSelected_Objects[y][x]["id"];
   if (upgradeID>-1){
        if (upgrades[upgradeID]["modify"] === true){
            for(m = 0; m<upgrades[upgradeID]["modifier_func"].length; m++){
            switch (upgrades[upgradeID]['modifier_func'][m][0]) { //on va vérifier le numéro à l'index 0 de chaque table dans modifier_func. Ce numéro indique une fonction à exectuer
            case 0 :
                break;
            case "auto_equip":
                auto_equip(upgrades[upgradeID]['modifier_func'][m][1], upgrades[upgradeID]['modifier_func'][m][2]);
                break;
            case "add_slots" :
                add_slots(upgrades[upgradeID]['modifier_func'][m][1]);
                break;
            case "also_Occupies" :
                also_Occupies(upgrades[upgradeID]['modifier_func'][m][1]);//, upgrades[upgradeID]['modifier_func'][m][2]);
                break;       
         
            case "may_remove_slots" :
                may_remove_slots(upgrades[upgradeID]['modifier_func'][m][1]);
                break;
            case "solitary" :
                solitary()
                break;
            default :
                alert("There's a bug that should be reported (checkUpgradeModifier)");
                break;
                }
            }
    }

    }
}

function check_restricted_List(){ //check si l'upgrade ou le pilote est déjà utilisé par un(e) autre du même nom
   
    
    let newname = '';
    let maxnbr = 8;
    if (z===0){ //si on séléctionne la valeur vide d'un menu (la ligne 0), il faut arrêter la vérif
        if (x===-1){
            pilot_list[y] =  { name: "", points: 0 };
            //We remove all selected upgrades for this pilot. Allows to remove an eventual title upgrade.
            removeElementsByClass('slotElement'+y);
            restricted_List[y] = [y];
            fillUpgradesSelected(y);
            restricted_List[8][y] = 'pilot'+y;
            

        }else{ //it's an upgrade
            //upgradesSelected[y][x] = event.target.value;
            upgradesSelected_Objects[y][x] = -1;
            fillUpgradesSelected(y);
            update_restricted_List(y);
         
        }
        return;
    }
    
    if (x === -1){ //si c'est un pilote
        newname = pilot_list[y]['name_'+language];
        maxnbr = pilot_list[y]['max_per_squad']
    }else{ // si c'est une upgrade
        newname = upgrades_Objects_Val[y][x][z-1]['name_'+language];
        maxnbr = upgrades_Objects_Val[y][x][z-1]['max_per_squad'];
    }
    
    if (maxnbr === 8){
        update_restricted_List(y);
        return; // si il n'y a pas de limitation on arrête
    }

    while (maxnbr>0) {
    for (let i=0 ; i<9 ; i++){
        for (let j = 0 ; j<restricted_List[i].length ; j++){
            if (restricted_List[i][j]===newname){
                maxnbr = maxnbr -1 ;
            }
        }
        }
        break;
    }
    
    if (maxnbr <= 0) { // cela arrive si on a excédé le nombre d'exemplaires de l'upgrade/pilote
        alert(newname +' is no more available in your squad');
        //event.target.selectedIndex = 0;
        if (x=== -1){ //il faut remettre à jour certaines listes
            let pilotMenuToReset = document.getElementById('menu_pilot_'+y);
            pilotMenuToReset.selectedIndex = 0;
            pilot_list[y] =  { name: "", points: 0 };
            //We remove all selected upgrades for this pilot. Allows to remove an eventual title upgrade.
            removeElementsByClass('slotElement'+y);
            restricted_List[y] = [y];
            fillUpgradesSelected(y);
            restricted_List[8][y] = 'pilot'+y;

        }else{
            //upgradesSelected[y][x] = event.target.value;
            upgradesSelected_Objects[y][x] = -1;
            fillUpgradesSelected(y);
            update_restricted_List(y);
        }
    }else{
        update_restricted_List(y); //l'upgrade ou le pilote est accepté donc on peut mettre à jour cette restricted_List
    }
    
}
     
function update_restricted_List(yy){ //va mettre à jour la restricted_List. les pilotes sont mis dans une 9 ème table, sinon les upgrades sont mises dans les 8 premières tables
    
    //First we study the case of a pilot modification
    if (x===-1){
        let namepil = "menu_pilot"+yy;
        if (pilot_list[yy]['max_per_squad'] < 8){
            namepil = pilot_list[yy]['name_'+language];
        }else{
            namepil = 'pilot'+y;
        }
        restricted_List[8][yy]= namepil;
    }

    //Then we study the case of an upgrade modification
    if (x>=0){
        for (let i=0 ; i<upgradesSelected_Objects[yy].length ; i++){
            slotmenu = document.getElementById('slot'+yy+'_'+i);
            z = slotmenu.selectedIndex;
            let nameupg = 'slot'+yy+'_'+i;
            if ((z > 0) && (upgrades_Objects_Val[yy][i][z-1]['max_per_squad'] < 8)) { // si ce n'est pas une upgrade limitée, alors max per squad = 8 et il faut remettre une valeur standard dans la restricted_List
                nameupg = upgrades_Objects_Val[yy][i][z-1]['name_'+language];
            }else{
                nameupg = 'slot'+y+'_'+i;
            }
            restricted_List[yy][i]= nameupg;
            
        }
    }
}
    
function auto_equip(Slot, indexUpgrade){ //action n°1
    // on va faire un check si l'upgrade est limitée. On ne peut pas se servir de la fonction check_restricted_List car le champ visé par l'event est celui du pilote et non de l'upgrade. On va donc recopier une partie de son code et l'adapter
    nameUpgrade = upgrades[indexUpgrade]['name_'+language]; 
    maxNbrUpgrade = upgrades[indexUpgrade]['max_per_squad'];
    while (maxNbrUpgrade>0) {
        for (let i=0 ; i<9 ; i++){
            for (let j = 0 ; j<restricted_List[i].length ; j++){
                if (restricted_List[i][j]===nameUpgrade){
                    maxNbrUpgrade = maxNbrUpgrade -1 ;
                }
            }
            }
           
            break;
        }
    if (maxNbrUpgrade <= 0) {
        alert(nameUpgrade +' is no more available in your squad');
        document.getElementById('menu_pilot_'+y).selectedIndex = 0; //on refuse la prise en compte du pilote
        restricted_List[8][y] = 'pilot'+y;
        restricted_List[y] = [y];
        removeElementsByClass('slotElement'+y);
        return;
    }
    // fin du check
    let numero_slot = 0; 
    for(let i = 0;i<upgrades_Type[y].length;i++){
        if (upgrades_Type[y][i]===Slot){
            numero_slot=i;
        }
    }
    let slotToEquip = document.getElementById('slot'+y+'_'+numero_slot);
    let indexSlot = 0 // We have to look for the index in the menu that match with our upgrade we want to equip
    for(let k=0 ; k<upgrades_Objects_Val[y][numero_slot].length ; k++){
        if (upgrades_Objects_Val[y][numero_slot][k]['name_'+language] === nameUpgrade) {
            indexSlot=k;
            break;
        }
    }
       
    slotToEquip.selectedIndex = indexSlot+1;
    slotToEquip.setAttribute("disabled","");
    fillUpgradesSelected(y);
    restricted_List[y][numero_slot]=nameUpgrade;
    
}

function  add_slots (targetSlot){ //Action n°2 : A utiliser si une upgrade rajoute des slots
   
    let nbrSlots = upgrades_Type[y].length;
    shipslot = document.getElementById('shipslots'+y);
    slotmenu = document.createElement('select');
    slotmenu.setAttribute('id', 'slot'+y+"_"+nbrSlots);
    slotmenu.setAttribute('class', 'slotElement'+y+' '+targetSlot);
    shipslot.appendChild(slotmenu);
        //Il faut créer la liste des upgrades pour populate les nouveaux menus
    let upgObjList = [];
    
        for (let k=0 ; k<upgrades.length ; k++) {
            //First, we write a rule that says that Talent-special which are the faction talents can be selected in every talent menu
            if (((targetSlot==="Talent-shooting") || (targetSlot==="Talent-piloting") || (targetSlot==="Talent-leadership") || (targetSlot==="Talent-elite")) && (upgrades[k]["slot"]==="Talent-special") && ((upgrades[k]["faction"].includes(factionno1))||(upgrades[k]["faction"].includes(factionno2))||(upgrades[k]["faction"].includes(factionno3)))){
                upgObjList.push(upgrades[k]); 
                  }
    

            //Then we write the global natural rule to populate the slot menus with the right slot objects
            if ((targetSlot===upgrades[k]["slot"]) && ((upgrades[k]["faction"]==="")||(upgrades[k]["faction"].includes(factionno1))||(upgrades[k]["faction"].includes(factionno2))||(upgrades[k]["faction"].includes(factionno3)))) {
                upgObjList.push(upgrades[k]); //on va prendre tous les objets et les mettre dedans
                  }
        }
        
        upgrades_Objects[y].push(upgObjList);
        upgrades_Type[y].push(targetSlot);
        let slotmenucontent = ['<'+targetSlot+'>'];
        let slotmenuobjects = [];
    //on reprend une partie du code checkUpgRestriction(). On n'appelle pas la fonction car le slotmenu est réinitialisé entièrement, ce qui fait perdre toutes les upgrades sélectionnées
    for (let j=0; j<upgrades_Objects[y][nbrSlots].length; j++){
            
    if (upgrades_Objects[y][nbrSlots][j]['available']===true){
        switch (upgrades_Objects[y][nbrSlots][j]['slot']) {
            case 'Talent-shooting' :
            case 'Talent-piloting' :
            case 'Talent-leadership' :
            case 'Talent-elite' :
            case 'Talent-special' :
            case 'Force-Base' :
            case 'Force-Dark':
            case 'Force-Light':
                slotmenucontent.push(upgrades_Objects[y][nbrSlots][j]['name_'+language]+" *"+upgrades_Objects[y][nbrSlots][j]['talent_points']+"*");
                slotmenuobjects.push(upgrades_Objects[y][nbrSlots][j]);
                break;
            default :    
                slotmenucontent.push(upgrades_Objects[y][nbrSlots][j]['name_'+language]+" ("+upgrades_Objects[y][nbrSlots][j]['points']+")");
                slotmenuobjects.push(upgrades_Objects[y][nbrSlots][j]);
        break
        }
    }else{
        
        testRestriction(y,upgrades_Objects[y][nbrSlots][j]['restrictions']);
        
        if (restrict===true) {
            switch (upgrades_Objects[y][i][j]['slot']) {
                case 'Talent-shooting' :
                case 'Talent-piloting' :
                case 'Talent-leadership' :
                case 'Talent-elite' :
                case 'Talent-special' :
                case 'Force-Base' :
                case 'Force-Dark':
                case 'Force-Light':
                    slotmenucontent.push(upgrades_Objects[y][nbrSlots][j]['name_'+language]+" *"+upgrades_Objects[y][nbrSlots][j]['talent_points']+"*");
                    slotmenuobjects.push(upgrades_Objects[y][nbrSlots][j]);
                    break;
                default :    
                    slotmenucontent.push(upgrades_Objects[y][nbrSlots][j]['name_'+language]+" ("+upgrades_Objects[y][nbrSlots][j]['points']+")");
                    slotmenuobjects.push(upgrades_Objects[y][nbrSlots][j]);
            break
            }
    }
    }
    fillUpgradesSelected(y);
    }
    
    upgrades_Objects_Val[y].push(structuredClone(slotmenuobjects));
   
    populateMenu('slot'+y+'_'+nbrSlots,slotmenucontent);

    //fin de la recopie du code
    //On va rajouter 1 index à upgradesSelected_Objects[y]. On rajoute un '-1' qui correspond à un menu où on n'a pas sélectionné d'upgrade
    upgradesSelected_Objects[y].push(-1);

        slotmenu.addEventListener("mouseover", function(event){
            identifyElement(event);
            displayDescriptionUpgrade(event);
        })

        slotmenu.addEventListener("input", function(event) {//cette faction décrit le calcul des mises à jour des points pour le loadout et le cout du pilote
            identifyElement(event);
            check_restricted_List();
            fillUpgradesSelected(y)
            updateUpgradeCount(y);
            updateTotalCost();
            displayDescriptionUpgrade(event);
            checkUpgradeModifier(event);
            fillUpgradesSelected(y)
    })

}

function also_Occupies(targetSlot){ //Action n°3 : A utiliser lorsqu'une upgrade utilise un slot de plus. On va en plus écouter le menu qui a été rempli pour inverser l'opération si l'upg est retirée.
    fillUpgradesSelected(y);
    let field = null;
    for (let i = 0; i < upgradesSelected_Objects[y].length; i++) {
        if (upgradesSelected_Objects[y][i] === -1) {
            field = document.getElementById('slot' + y + '_' + i);
            
            if(field.value === '<' + targetSlot + '>'){
                field.setAttribute('disabled', '');
                break;
            }else{
                field = null;
            }
                
        }
    }
   
    let upgslot = document.getElementById('slot' + y + '_' + x);
          
        
        if (!field) {
        alert('Not Available. <' + targetSlot + '> required.');
        if (upgslot) {
            upgslot.selectedIndex = 0;
        }
        return;
        }

    let listenfunction = function () {
    field.removeAttribute('disabled');
    fillUpgradesSelected(y);
    
    upgslot.removeEventListener('input', listenfunction);
    };

    if (upgslot) {
    upgslot.addEventListener('input', listenfunction);
    }
}

function change_chassis(chassisID1,chassisID2) { //Action n°4 : permet de changer le chassis du pilote
    let chassiszone1 = document.getElementById("chassis1"+y);
    let chassiszone2 = document.getElementById("chassis2"+y);
    chassiszone1.textContent = chassis[chassisID1]['name'];
    chassiszone2.textContent = chassis[chassisID2]['name'];
    chassis_selected[y][0] = chassisID1;
    chassis_selected[y][1] = chassisID2;
  

}

function reduce_logistic_cost(slotType) { //Action n°5
    let menu_slotType = [];
    for (k=0 ; k<upgrades_Type[y].length ; k++) {
        if (upgrades_Type[y][k]===slotType) {
            menu_slotType.push(k);
        }
    }
    

   for (k=0 ; k<menu_slotType.length ; k++) {
        for (l=0 ; l<upgrades_Objects_Val[y][menu_slotType[k]].length ; l++) {
            upgrades_Objects_Val[y][menu_slotType[k]][l]['points'] = upgrades_Objects_Val[y][menu_slotType[k]][l]['points'] - 1 ;
      
       
        }
    }
    

}

function may_remove_slots(slot){ //Action n°10 : permet de retirer des slots
        //WARNING ! The order of the slots to remove is very important. You have to start removing the last slot, and keep on removing them starting from the last one. Or Else the function 'may_remove_slot' will fail. The reason is a bit tricky, but to make it simple, this function will remove (splice) elements in the array upgrades_Objets and upgrades_Type thinking the position is the last digit of the slotmenu.id. 
       
        let upgslot = document.getElementById('slot'+y+'_'+x);
                
    
        let fieldtoremove = document.getElementsByClassName('slotElement'+y+' '+slot);
        
        
        let listenfunction = function(){
                
                idfield = fieldtoremove[fieldtoremove.length-1].id; //besoin de connaitre la position de champ pour pouvoir l'extraire de upgrades_Object et upgrades_Type. 
                positionfield = idfield.substring(6);
                upgrades_Objects[y].splice(positionfield, 1);
                upgrades_Type[y].splice(positionfield, 1);
                upgrades_Objects_Val[y].splice(positionfield, 1);
                fieldtoremove[fieldtoremove.length-1].parentNode.removeChild(fieldtoremove[fieldtoremove.length-1]);
                fillUpgradesSelected(y);
               
                upgslot.removeEventListener('input', listenfunction);
                upgradesSelected_Objects[y].pop(); //On va retirer la dernière valeur de upgradesSelected_Objects car il n'y a plus d'élément à cet endroit
                updateUpgradeCount(y);
                updateTotalCost();
            }
            if (upgslot) {
                   
                upgslot.addEventListener('input', listenfunction)  ;
            }
        fillUpgradesSelected(y); 
        updateUpgradeCount(y);
        
}

function add_logistic_points(val){ //When you select a logistic_supply, logisticEquipped should be updated immediately, and I don't think it should change anymore. update : had to change the code to include the remotes.
    if (y>-1) { // if a remote is selected, y should be equal to -1, Cf identifyElement()
        logisticEquipped[y]=-val;
    }else{ //a remote is selected if y === -1
        logisticEquipped[8+Ry]=-(val * remoteSelected_Objects[Ry][1]); // first pilots, then remotes in this table.
    }
}

function solitary() {

    if (restricted_List[8][y] === "Riff Tamson"){
        return;
    }
    if (restricted_List[9][0] === "Solitary") {
        alert('There is already a Solitary upgrade in your squad !');
        upgradesSelected_Objects[y][x] = -1;
        document.getElementById('slot'+y+'_'+x).selectedIndex = 0;
        document.getElementById('slot'+y+'_'+(Number(x)+Number(1))).removeAttribute('disabled'); //I placed the calculator slot just after the crew, that explains the x+1
        update_restricted_List(y);
        return;
    }

    restricted_List[9].unshift("Solitary");

    solitary_field = document.getElementById('slot' + y + '_' + x);

    solitary_Listen_Function = function () {
        restricted_List[9].shift();
        solitary_field?.removeEventListener('input',solitary_Listen_Function);
        solitary_field = null;
        solitary_Listen_Function = null;
    };

    solitary_field.addEventListener('input',solitary_Listen_Function);
}
 
const solitaryObserver = new MutationObserver(() => { //useful when the pilot with the solitary restriction is removed, because in this case, we still have to execute the solitary_Listen_Function to remove 'Solitary' from the restricted_List

    if (solitary_field && !document.contains(solitary_field)) {

        solitary_Listen_Function();
    }
});

solitaryObserver.observe(document.body, {
    childList: true,
    subtree: true
});



function upgradeListGet(yy) { //va chercher les options pour populate les menus de slots crées avec displaylots(), et remplit la var upgrades_Objects
  
    let index = 0; 
    upgrades_Objects[yy] = [];
    
    upgrades_Objects_Val[yy] = [];
    
    
    try { //Si on ne met pas ça, le fait d'avoir une valeur non définie fait planter la fonction
    if  (typeof pilot_list[yy]["slots"][0] === 'undefined') { //la valeur 0 a été mise dans tous endroits où il n'y avait pas de slot (exemple: les pilotes génériques)
        console.log('no slots')
        }
        else{
            //if (pilot_selected_list[y]==='<Select Pilot>'){ //if no pilot is selected
            if (pilot_list[y]["name"]===''){ //if no pilot is selected
            return;
            }
            
            for (let i=0 ; i<pilot_list[yy]["slots"].length;i++) {
                let upgObjList = [];
                for (let k=0 ; k<upgrades.length ; k++) {
                    //first we take care of the talent-special to be selectable in the other talent menus
                    if (((pilot_list[yy]["slots"][i]==="Talent-shooting") || (pilot_list[yy]["slots"][i]==="Talent-piloting") || (pilot_list[yy]["slots"][i]==="Talent-leadership") || (pilot_list[yy]["slots"][i]==="Talent-elite")) && (upgrades[k]["slot"]==="Talent-special") && ((upgrades[k]["faction"].includes(factionno1))||(upgrades[k]["faction"].includes(factionno2))||(upgrades[k]["faction"].includes(factionno3)))){
                        upgObjList.push(structuredClone(upgrades[k]));
                          }
                     
                    //then it's the normal algorythm
                    if ((pilot_list[yy]["slots"][i]===upgrades[k]["slot"]) && ((upgrades[k]["faction"]==="")||(upgrades[k]["faction"].includes(factionno1))||(upgrades[k]["faction"].includes(factionno2))||(upgrades[k]["faction"].includes(factionno3)))) {
                     upgObjList.push(structuredClone(upgrades[k])); //on va prendre tous les objets et les mettre dedans
              }
            }
        upgrades_Objects[yy].push(upgObjList); //Ainsi, ce tableau aura cette structure : [['pilote1' [Objets talent][objets torpille][objets modifications]]['pilote2' [objets talent][objets modification]]....] 
        index++;
    }
    }
    } catch (error) {
        console.log("no slots"+index)
    } 
      
 
    for (let i=0 ; i<ships[pilot_list[yy]["shipId"]]["slots"].length;i++) {
    upgObjList = [];   
    
        for (let k=0 ; k<upgrades.length ; k++) {
        if ((ships[pilot_list[yy]["shipId"]]["slots"][i]===upgrades[k]["slot"]) && ((upgrades[k]["faction"]==="")||(upgrades[k]["faction"].includes(factionno1))||(upgrades[k]["faction"].includes(factionno2))||(upgrades[k]["faction"].includes(factionno3)))) {
                      
            upgObjList.push(structuredClone(upgrades[k])); //on va prendre tous les objets et les mettre dedans
    }   
    }
    upgrades_Objects[yy].push(upgObjList); //Ainsi, ce tableau aura cette structure : [ [ [Objets talent pil 1],[objets torpille pil 1],[objets modifications pil 1] ], [ [objets talent pil 2 ], [objets modification pil 2] ], ....] 
    }
}

function leaderSelection(){
    removeElementsByClass("new")
     
    
    document.getElementById("descript_upg").innerHTML="";
    shipquantity = -1;
    remotequantity = -1;
    y= 0;
    x=0;
    z=0;
    Ry=0;
    Rx=0;
    Rz=0;
    //pilot_selected_list=[];
    upgrades_Type = [[],[],[],[],[],[],[],[]];
    upgrades_Objects= [[],[],[],[],[],[],[],[]];
    //upgradesSelected = [[],[],[],[],[],[],[],[]];
    upgrades_Objects_Val= [[],[],[],[],[],[],[],[]];
    upgradesSelected_Objects = [[],[],[],[],[],[],[],[]];
    pilot_objects = [[],[],[],[],[],[],[],[]];
    restricted_List = [[0],[1],[2],[3],[4],[5],[6],[7],[8],[9]];
    remoteSelected_Objects = [[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0],[{"points":0},0]] ;
    logisticEquipped = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
    pilot_list = [{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0},{name:"",points:0}];
    chassis_selected = [[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]];
    restrict = false ;

    select_ship_list();
    select_remote_list();
    
    
    updateTotalCost();
}
function shipSelection(numero){

        
        restricted_List[y] = []; //Il faut nettoyer toutes les infos du ship/pilot/slots précédent
        restricted_List[8][y] = ""; //Il faut aussi retirer le nom du pilote
        upgradesSelected_Objects[y] = [];
        //upgradesSelected[y] = []; //Il faut nettoyer toutes les infos du ship/pilot/slots précédent
        upgrades_Objects[y] = []; //Il faut nettoyer toutes les infos du ship/pilot/slots précédent
        upgrades_Objects_Val[y] = []; //Il faut nettoyer toutes les infos du ship/pilot/slots précédent
        upgrades_Type[y] = []; //Il faut nettoyer toutes les infos du ship/pilot/slots précédent
        pilot_list[y]= {name:"",points:0}; //Il faut nettoyer toutes les infos du ship/pilot/slots précédent
        chassis_selected[y] = [0,0];
        document.getElementById("chassis1"+numero).textContent = "";
        document.getElementById("chassis2"+numero).textContent = "";
        document.getElementById("title"+numero).textContent = "";
        document.getElementById("points"+numero).textContent = "";
}
function pilotSelection(numero){
     
        
        logisticEquipped[y] = 0 ;
        upgrades_Type[y] = [] ;
        upgrades_Objects[y] = [];
        upgrades_Objects_Val[y] = [];
        //upgradesSelected[y] = [];
        upgradesSelected_Objects[y] = [];
        restricted_List[y]=[y];
        
        dataGetFromPilot();
        check_restricted_List();
        
        
        display_Pilot_Chassis_Title_Points();
        displayslots(numero)  ;
        upgradeListGet(numero);
        checkUpgRestriction(numero);
        
        displayDescriptionPilot(numero);
        checkPilotModifier();
        checkUpgRestriction(numero); //on le refait car il peut y avoir des upgrades disponibles suite à check pilot modfier (exemple : Emon gagne 2 slot de payload ce qui lui permet d'équiper les générateurs de sous munitions)
        
        updateTotalCost();
}

function remoteSelection(numero){ //PLOP
    logisticEquipped[8+numero] = 0 ;
    
    display_remote_Chassis_Points();

    updateTotalCost();
}

function add_ship() {//fonction qui permet d'ajouter un nouveau vaisseau. S'active via le bouton Addship
    shipquantity++;
    let numero = String(shipquantity);
    const squad = document.getElementById("squad");
    
    let newpara = document.createElement('div');
    let newdiv = document.createElement('div');
    let newship = document.createElement('select');
    let newpilot = document.createElement('select');
    let newzone = document.createElement('div');
    let newchassis1 = document.createElement('div');
    let newchassis2 = document.createElement('div');
    let newtitle = document.createElement('div');
    let newpoints = document.createElement('div');
    let newslots = document.createElement('div');
    let newinitiative = document.createElement('div');
    let newremovebutton = document.createElement('button');
    
    newpara.setAttribute('id','p'+shipquantity);
    newpara.setAttribute('class','new '+shipquantity);
    newdiv.setAttribute('id','ship'+numero);
    newdiv.setAttribute('class','ship');
    newship.setAttribute('id','menu_ship_'+numero );
    newship.setAttribute('class','menu shipmenu' );
    newpilot.setAttribute('id','menu_pilot_'+numero);
    newpilot.setAttribute('class','menu shipmenu pilotmenu');
    newinitiative.setAttribute('id','initiative'+numero);
    newinitiative.setAttribute('class','initiative');
    newremovebutton.setAttribute('id','removeB'+numero);
    newremovebutton.setAttribute('class','bouton removeB');
    newpoints.setAttribute('id','points'+numero);
    newpoints.setAttribute('class','points');
    
    newzone.setAttribute('id','zone'+numero);
    newzone.setAttribute('class','zone');
    newchassis1.setAttribute('id','chassis1'+numero);
    newchassis1.setAttribute('class','chassis');
    newchassis2.setAttribute('id','chassis2'+numero);
    newchassis2.setAttribute('class','chassis');
    newtitle.setAttribute('id','title'+numero);
    newtitle.setAttribute('class','title');
    
    
    newslots.setAttribute('id','shipslots'+numero);
    newslots.setAttribute('class','slot '+numero);
    
    
    
    squad.appendChild(newpara);
    newpara.appendChild(newdiv);
    newpara.appendChild(newzone)
    newdiv.appendChild(newship);
    newdiv.appendChild(newpilot);
    newdiv.appendChild(newinitiative);
    newdiv.appendChild(newremovebutton);
    newdiv.appendChild(newpoints);
    newzone.appendChild(newchassis1);
    newzone.appendChild(newchassis2);
    newzone.appendChild(newtitle);
    
    newpara.appendChild(newslots);
    
    
    
    populateMenu("menu_ship_"+numero, ship_available);
    //ajout de l'écoute d'un input sur le nouveau menu newship
    newship.addEventListener('input', function(event) {
        identifyElement(event);
        pilot_objects[y] = []; //Il faut nettoyer toutes les infos du ship/pilot/slots précédent
        select_pilot_list();
        displayDescriptionShip(event);
        removeElementsByClass("slotElement"+y);
        shipSelection(numero);
               
    }) ;

    newship.addEventListener('mouseover', function(event){
        identifyElement(event);
        displayDescriptionShip(event);
        
    })
    newpilot.addEventListener("mouseover", function(event){
        //y = event.target.id.slice(11,12); //y = numéro du pilote modifié
        identifyElement(event);
        displayDescriptionPilot(numero);
    })
    
    newpilot.addEventListener('input', function(event) {
        identifyElement(event);
        pilotSelection(numero);
       
    });
    
    newchassis1.addEventListener('click', function(event){
        identifyElement(event);
        display_chassis_title_window(event);
    })
    newchassis2.addEventListener('click', function(event){
        identifyElement(event);
        display_chassis_title_window(event);
    })
    newtitle.addEventListener('click', function(event){
        identifyElement(event);
        display_chassis_title_window(event);
    })
    
    
    
    newremovebutton.textContent = 'Del';
    newremovebutton.addEventListener('click', function(event){ //we code the remove button located on the same line as the pilot and ship
        let buttonID = event.target.id;
        xB = buttonID.slice(-1);
        yB = Number(xB);
        sQ = shipquantity;
        
        remove_ship(xB);
        
        for (w=yB ; w<(sQ) ; w++) {
            
            pilot_objects[w]=pilot_objects[w+1];
            //pilot_selected_list[w]=pilot_selected_list[w+1];
            upgrades_Type[w] = upgrades_Type[w+1];
            upgrades_Objects[w]= upgrades_Objects[w+1];
            
            //upgradesSelected[w] = upgradesSelected[w+1];
            upgradesSelected_Objects[w] = upgradesSelected_Objects[w+1];
            upgrades_Objects_Val[w]= upgrades_Objects_Val[w+1];
            restricted_List[w] = restricted_List[w+1];
            restricted_List[8][w] = restricted_List[8][w+1];
            pilot_list[w] = pilot_list[w+1];
            chassis_selected[w] = chassis_selected[w+1];
            logisticEquipped[w] = logisticEquipped[w+1];
            
            
            div_pxB1 = document.getElementById("p"+(w+1));
            div_pxB1.setAttribute('class', 'new '+w);
            div_pxB1.setAttribute('id', 'p'+w);
            div_shipxB1 = document.getElementById("ship"+(w+1));
            div_shipxB1.setAttribute('id','ship'+w);
            div_shipslotsxB1 = document.getElementById('shipslots'+(w+1));
            div_shipslotsxB1.setAttribute('id', 'shipslots'+w);
            div_shipslotsxB1.setAttribute('class', 'slot '+w);
            
            
            div_upgradeButtonxB1 = document.getElementById('upgradeButton'+(w+1));
            div_upgradeButtonxB1.setAttribute('id', 'upgradeButton'+w);
            div_zonexB1 = document.getElementById('zone'+(w+1));
            div_zonexB1.setAttribute('id', 'zone'+w);
            div_chassis1xB1 = document.getElementById('chassis1'+(w+1));
            div_chassis1xB1.setAttribute('id', 'chassis1'+w);
            div_chassis2xB1 = document.getElementById('chassis2'+(w+1));
            div_chassis2xB1.setAttribute('id', 'chassis2'+w);
            div_titlexB1 = document.getElementById('title'+(w+1));
            div_titlexB1.setAttribute('id', 'title'+w);
            div_pointsxB1 = document.getElementById('points'+(w+1));
            div_pointsxB1.setAttribute('id', 'points'+w);
            div_removeButtonxB1 = document.getElementById('removeB'+(w+1));
            div_removeButtonxB1.setAttribute('id', 'removeB'+w);
            
            menu_shipxB1 = document.getElementById('menu_ship_'+(w+1));
            menu_shipxB1.setAttribute('id','menu_ship_'+w);
            
            
            menu_pilotxB1 = document.getElementById('menu_pilot_'+(w+1));
            menu_pilotxB1.setAttribute('id','menu_pilot_'+w);
            
            initiativexB1 =document.getElementById('initiative'+(w+1));
            initiativexB1.setAttribute('id','initiative'+w);
            
            //We modify all the id and classes of the upgrade slots
            for(h=0 ; h<upgrades_Objects[w].length ; h++){
                slotxB1 = document.getElementById('slot'+(w+1)+'_'+h);
                slotxB1.setAttribute('id','slot'+w+'_'+h);
                //For the classes, it's a bit more difficult. it looks like 'slotElement1 Turret (hidden)'. We have to extract the beginning without changing the end.
                classElement = slotxB1.getAttribute('class');
                classElementType = classElement.slice(13);
                slotxB1.setAttribute('class','slotElement'+w+' '+classElementType);
                
                }
                }
        //If the ship that was removed was not the last one, we have to delete the 'last ship in the list' datas that are still present in its former place number (which is now the actual shipquantity. For example, we have ship0 ship1 and ship2, so sQ=3. we remove ship2. the remove_ship(1) executes, and then sQ=2. The 'for' loop above excutes from 1, to sQ=2 excluded. So we have now ship0, newship1=oldship2, AND we haven't erased the data of oldship2. We just have copied them)
        pilot_objects[sQ]= [];
        //pilot_selected_list[sQ]= [];
        upgrades_Type[sQ] = [];
        upgrades_Objects[sQ]= [];
        
        upgradesSelected_Objects[sQ] = [];
        upgrades_Objects_Val[sQ]= [];
        restricted_List[sQ] = [];
        restricted_List[8][sQ] = "";
        pilot_list[sQ] = {name:"",points:0};
        chassis_selected[sQ] = [0,0];
        logisticEquipped[sQ] = 0;
        talentEquipped[sQ]= 0;
        //We update logisticequipped, the logistic total and the total cost
        for (h=0 ; h<shipquantity+1 ; h++){ 
            updateUpgradeCount(h);
            
        }
        updateTotalCost();
            }
            
    
    )
}

function remove_ship(n) { //fonction qui permet de retirer un vaisseau. S'active via le bouton DEL
   
    removeElementsByClass("new "+n); //retire la balise <p> qui contient tous les éléments
    
    pilot_objects[n]=[];
    //pilot_selected_list[n]="";
    upgrades_Type[n] = [];
    upgrades_Objects[n]= [];
    upgradesSelected_Objects[n] = [];
    //upgradesSelected[n] = [];
    logisticEquipped[n] = 0;
    upgrades_Objects_Val[n]= [];
    restricted_List[n] = [n]; //retrait des upgrades du dernier vaisseau
    restricted_List[8][n] = "";  //retrait du nom du pilote du dernier vaisseau
    pilot_list[n] = {name:"",points:0};
    chassis_selected[n] = [0,0]; //on remet le chassis à 0
    if (shipquantity>-1){
        shipquantity--;
    }
}

function add_remote(){ //fonction qui permet de rajouter un engin distant/remote tels que les Logistic Supply
    remotequantity++;
    let numero = String(remotequantity);
    const squad = document.getElementById("squad");
    
    let newpara = document.createElement('div');
    let newdiv = document.createElement('div');
    let newremote = document.createElement('select');
    let newremotequantity = document.createElement('select');
    let newzone = document.createElement('div');
    let newpoints = document.createElement('div');
    let newinitiative = document.createElement('div');
    let newremovebutton = document.createElement('button');
    let newchassis = document.createElement('div');
    
    newpara.setAttribute('id','remP'+remotequantity);
    newpara.setAttribute('class','new remote '+remotequantity);
    newdiv.setAttribute('id','remote'+numero);
    newdiv.setAttribute('class','ship');
    newremote.setAttribute('id','menu_remote_'+numero );
    newremote.setAttribute('class','menu shipmenu' );
    newremotequantity.setAttribute('id','menu_remQuantity_'+numero);
    newremotequantity.setAttribute('class','menu shipmenu pilotmenu');
    newinitiative.setAttribute('id','initiativeRemote'+numero);
    newinitiative.setAttribute('class','initiative');
    newremovebutton.setAttribute('id','removeBRemote'+numero);
    newremovebutton.setAttribute('class','bouton removeB');
    newpoints.setAttribute('id','remotePoints'+numero);
    newpoints.setAttribute('class','points');
    
    newzone.setAttribute('id','zoneRemote'+numero);
    newzone.setAttribute('class','zone');
    newchassis.setAttribute('id','remoteChassis'+numero);
    newchassis.setAttribute('class','chassis');
 
    
    newpara.appendChild(newdiv);
    newpara.appendChild(newzone)
    newdiv.appendChild(newremote);
    newdiv.appendChild(newremotequantity);
    newdiv.appendChild(newinitiative);
    newdiv.appendChild(newremovebutton);
    newdiv.appendChild(newpoints);
    newzone.appendChild(newchassis);
    squad.appendChild(newpara);
    

    populateMenu("menu_remote_"+numero, remote_available);
    
    newremote.addEventListener('input', function(event) {     //ajout de l'écoute d'un input sur le nouveau menu newremote
        identifyElement(event);
        remoteSelected_Objects[Ry] = [remoteObject_available[Rz],0];
        select_remoteQuantity_List(); //on remplit le menu remQuantity, et on le remet sur l'index 0
        displayDescriptionRemote(event);
        
               
    }) ;
    
    newremotequantity.addEventListener('input', function(event) {
        identifyElement(event);
        remoteSelected_Objects[Ry][1] = newremotequantity.selectedIndex;
        remoteSelection(Ry);
        checkRemoteModifier();
        updateTotalCost();
    }) ;

    newremote.addEventListener('mouseover', function(event){
        identifyElement(event);
        displayDescriptionRemote(event);
        
    })
    
    
    newchassis.addEventListener('click', function(event){
        identifyElement(event);
        display_chassis_title_window(event);
    })
    
    
    
    
    newremovebutton.textContent = 'Del';
    
    newremovebutton.addEventListener('click', function(event){ //we code the remove button located on the same line as the pilot and ship
        let buttonID = event.target.id;
        xB = buttonID.slice(-1);
        yB = Number(xB);
        rQ = remotequantity;
        
        remove_remote(xB);
        
        for (w=yB ; w<(rQ) ; w++) {
            
            remoteSelected_Objects[w]=remoteSelected_Objects[w+1];
            
            
            div_pxB1 = document.getElementById("remP"+(w+1));
            div_pxB1.setAttribute('class', 'newremote '+w);
            div_pxB1.setAttribute('id', 'remP'+w);
            div_remoteMenuxB1 = document.getElementById("menu_remote_"+(w+1));
            div_remoteMenuxB1.setAttribute('id','menu_remote_'+w);
            div_remQuantityMenuxB1 = document.getElementById("menu_remQuantity_"+(w+1));
            div_remQuantityMenuxB1.setAttribute('id','menu_remQuantity_'+w);
            
            div_zonexB1 = document.getElementById('zoneRemote'+(w+1));
            div_zonexB1.setAttribute('id', 'zoneRemote'+w);
            div_chassisxB1 = document.getElementById('remoteChassis'+(w+1));
            div_chassisxB1.setAttribute('id', 'remoteChassis'+w);
           
           
            div_pointsxB1 = document.getElementById('remotePoints'+(w+1));
            div_pointsxB1.setAttribute('id', 'remotePoints'+w);
            div_removeButtonxB1 = document.getElementById('removeBRemote'+(w+1));
            div_removeButtonxB1.setAttribute('id', 'removeBRemote'+w);
        
            
            initiativexB1 =document.getElementById('initiativeRemote'+(w+1));
            initiativexB1.setAttribute('id','initiativeRemote'+w);
            
            logisticEquipped[8+w]=logisticEquipped[8+w+1];
            
            
        }
        //If the remote that was removed was not the last one, we have to delete the 'last remote in the list' datas that are still present in its former place number (which is now the actual shipquantity. For example, we have remote0 remote1 and remote2, so rQ=3. we remove remote1. the remove_remote(1) executes, and then rQ=2. The 'for' loop above excutes from 1, to rQ=2 excluded. So we have now remote0, newremote1=oldremote2, AND we haven't erased the data of oldremote2. We just have copied them)
        remoteSelected_Objects[rQ]= [{"points":0},0];
        logisticEquipped[8+rQ]=0;
        rQ--;
        updateTotalCost();
        updateLogisticCount();
        
    })
    
}

function remove_remote(yy){
    removeElementsByClass("new remote "+yy); //retire la balise <p> qui contient tous les éléments
    
    remoteSelected_Objects[yy]=[{"points":0},0];
    if (remotequantity>-1){
        remotequantity--;
    }
}

function displayDescriptionPilot(i) { //permet d'afficher la capacité du pilote en bas de page
    description_upg_pil_Field=document.getElementById("descript_upg");
    description_upg_pil_Field.innerHTML="";
    if (pilot_list[y]["name"]===''){
        description_upg_pil_Field.innerHTML = "";
    }else{
        if (pilot_list[i]["charge"][0] > 0) {
            switch(pilot_list[i]["charge"][1]){
                    case "yellow":
                    for (k=0;k<pilot_list[i]["charge"][0];k++){
                        description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargestat.png">';
                    }
                        break;
                    case "red":
                    for (k=0;k<pilot_list[i]["charge"][0];k++){
                        description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargestatRed.png">';
                    }
                        break;
                     default:
                    break;
            }
            switch (pilot_list[i]["charge"][2]){
                    case "+" :
                    description_upg_pil_Field.innerHTML =description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargeplus.png">';
                    break;
                    case "-" :
                    description_upg_pil_Field.innerHTML =description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargeminus.png">';
                    break;
                    default :
                    break;
            }
        }
    }
    description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + pilot_list[i]["ability_"+language];

}

  

function displayDescriptionShip(event){ //displays ship stats (and actions and maneuvers ?)
    description_upg_pil_Field=document.getElementById("descript_upg");
    description_upg_pil_Field.innerHTML="";
    
    for (k=0; k<ships.length; k++){
        if (event.target.value === ships[k]["name"]) { //il faut pas oublier de virer les (x) dans les menus
            description_upg_pil_Field.innerHTML = '<span style="color: red">' +ships[k]["attack"][0][1] + '</span> <img src="img/attack'+ships[k]["attack"][0][0] +'.png" class="logo"/>';
            if (ships[k]['attack'].length>1){
                description_upg_pil_Field.innerHTML =  description_upg_pil_Field.innerHTML+'<span style="color: red">' +ships[k]["attack"][1][1] + '</span> <img src="img/attack'+ships[k]["attack"][1][0] +'.png" class="logo"/>';     
            }
            description_upg_pil_Field.innerHTML =  description_upg_pil_Field.innerHTML+'<span style="color: green">' +ships[k]["agility"] + '<span class="logo"/>';
            description_upg_pil_Field.innerHTML =  description_upg_pil_Field.innerHTML+'<span style="color: orange">' +ships[k]["hull"] + '<span class="logo"/>';
            description_upg_pil_Field.innerHTML =  description_upg_pil_Field.innerHTML+'<span style="color: blue">' +ships[k]["shields"] + '<span class="logo"/><br>';
            
            //display ship actions
            const actionsArray = ships[k]['actions'];
                let actionlist = document.createElement('div');
                actionlist.setAttribute('id','action'+y);
                actionlist.setAttribute("class","container actionBar");
                for(g=0 ; g<actionsArray.length ; g++){
                    
                    switch(actionsArray[g][0]){
                        case 0 : //if 0 is the first value, it is a simple action
                        newaction = document.createElement('div');
                        newaction.setAttribute('class','linkedcontainer');
                        newaction1 = document.createElement('img');
                        newaction1.setAttribute('class','logo '+k+''+actionsArray[g][1]);
                        newaction1.setAttribute('src', 'img/'+actionsArray[g][1]+'.png');
                        newaction.appendChild(newaction1);
                        actionlist.appendChild(newaction);
                        break;
                        case 1 : //if 1 is the first value, then it is a linked action
                        newaction = document.createElement('div');
                        newaction.setAttribute('class','linkedcontainer');
                        
                        newaction1 = document.createElement('img');
                        newaction1.setAttribute('src', 'img/'+actionsArray[g][1]+'.png');
                        newaction1.setAttribute('class','linkedimg '+k+''+actionsArray[g][1]);
                        
                        newlink = document.createElement('img');
                        newlink.setAttribute('src', 'img/fleche.png');
                        newlink.setAttribute('class','linkedimgarrow');
                        
                        newaction2 = document.createElement('img');
                        newaction2.setAttribute('src', 'img/'+actionsArray[g][2]+'.png');
                        newaction2.setAttribute('class','linkedimg '+k+''+actionsArray[g][2]);

                        newaction.appendChild(newaction1);
                        newaction.appendChild(newlink);
                        newaction.appendChild(newaction2);
                        actionlist.appendChild(newaction);
                        break;
                        default :
                        console.log('there is a mistake in ships.json for ship ID n°'+k);
                        break;
                    }
                }
            description_upg_pil_Field.appendChild(actionlist);
            
        //return;
        
    }
    }
    
   

}

function displayDescriptionUpgrade(event){ //permet d'afficher l'effet de l'amélioration sélectionée
    description_upg_pil_Field=document.getElementById("descript_upg");
    description_upg_pil_Field.innerHTML="";
           
    if (upgradesSelected_Objects[y][x]===-1){ //if nothing is selected in a menu (y,x), then upgradesSelected_Objects is equal to -1 (a number), and is not an object.
        return;
    }else{
    if (upgradesSelected_Objects[y][x]["charge"][0] > 0) {
            for (k=0;k<upgradesSelected_Objects[y][x]["charge"][0];k++){
                switch (upgradesSelected_Objects[y][x]["charge"][1]) {
                    case 'yellow':
                        description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargestat.png">';
                        break;
                    case 'red':
                        description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargestatRed.png">';
                        break;
                    default :
                        break;
                }
            }
            switch (upgradesSelected_Objects[y][x]["charge"][2]){
                case '+':
                    description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargeplus.png">';
                    break;
                case '-':
                    description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargeminus.png">';
                    break;
                default:
                    break;
            }

            }
        description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + upgradesSelected_Objects[y][x]["effect_"+language];
    }
}

function displayDescriptionRemote(event) {
    description_upg_pil_Field=document.getElementById("descript_upg");
    description_upg_pil_Field.innerHTML="";
    
    if (Rz===0){
        return;
    }
    
    if (remoteSelected_Objects[Ry][0]["charge"][0] > 0) {
        for (k=0;k<remoteSelected_Objects[Ry][0]["charge"][0];k++){
            switch (remoteSelected_Objects[Ry][0]["charge"][1]) {
                case 'yellow':
                    description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargestat.png">';
                    break;
                case 'red':
                    description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargestatRed.png">';
                    break;
                default :
                    break;
            }
        }
        switch (remoteSelected_Objects[Ry][0]["charge"][2]){
            case '+':
                description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargeplus.png">';
                break;
            case '-':
                description_upg_pil_Field.innerHTML = description_upg_pil_Field.innerHTML + '<img class="inline-img" src="img/chargeminus.png">';
                break;
            default:
                break;
        }
        
        description_upg_pil_Field.innerHTML += remoteSelected_Objects[Ry][0]["ability_"+language];
        
        
    }
}

function display_chassis_title_window(event) { //allows to display the chassis window when the user clicks on the chassis name
    chassistarget = event.target.id;
    n = chassistarget.slice(-2,-1); //n= 1 or 2 depending on the chassis clicked
    targettype = chassistarget.slice(0,-1); //targettype = chassis or title
    let chassisOverlay = document.createElement("div");
    chassisOverlay.setAttribute("id", "overlay1");
    chassisOverlay.setAttribute("class","overlay");
    let chassisWindow = document.createElement("div");
    chassisWindow.setAttribute("id", "popup");
    chassisWindow.setAttribute("class", "chassisTitleWindow");
    
    
    let chSel = chassis_selected[y];
    switch (targettype) {
        case 'chassis1' : //it's a pilot chassis
        chassisWindow.innerHTML = '<div id="effect1" class="effect1">'+chassis[chSel[0]]['effect1_'+language]+ '</div><div id="effect2" class="effect2">' + chassis[chSel[0]]['effect2_'+language] + '</div><div id="effect3" class="effect3">' + chassis[chSel[0]]['effect3_'+language] +'</div>';
        break;
        case 'chassis2' :  //it's a pilot chassis
        chassisWindow.innerHTML = '<div id="effect1" class="effect1">'+chassis[chSel[1]]['effect1_'+language]+ '</div><div id="effect2" class="effect2">' + chassis[chSel[1]]['effect2_'+language] + '</div><div id="effect3" class="effect3">' + chassis[chSel[1]]['effect3_'+language] +'</div>';
        break;
        case 'remoteChassis' : //it's a remote chassis
            chassisWindow.innerHTML = '<div id="effect1" class="effect1">'+chassis[remoteSelected_Objects[Ry][0]["chassis"][0]]['effect1_'+language]+ '</div><div id="effect2" class="effect2">' + chassis[remoteSelected_Objects[Ry][0]["chassis"][0]]['effect2_'+language] + '</div><div id="effect3" class="effect3">' + chassis[remoteSelected_Objects[Ry][0]["chassis"][0]]['effect3_'+language] +'</div>';
            break;
        case 'title' :
        chassisWindow.innerHTML = '<div id="effect1" class="effect1">'+upgrades[pilot_list[y]['titleID']]['name_'+language]+ '</div><div id="effect2" class="effect2">' + upgrades[pilot_list[y]['titleID']]['effect_'+language] +'</div>';  
        break;
        default :
        chassisWindow.innerHTML = "Element Not Defined. Submit Error to complete the Database";
        break;
    };

    
    
    
    document.body.appendChild(chassisOverlay);
    chassisOverlay.appendChild(chassisWindow);

    chassisWindow.addEventListener("click", function(e) { //We close the window when the user clicks on the chassis window or the main window
        e.stopPropagation();
        document.body.removeChild(chassisOverlay);
    })
    chassisOverlay.addEventListener("click", function() { //We close the window when the user clicks on the chassis window or the main window
        if (document.body.contains(chassisOverlay)) {
            document.body.removeChild(chassisOverlay);
        }
    })

}



//On écoute les changements sur selection leader pour "populate" préparer réinitialiser les valeurs
leaderselect = document.getElementById("menu_leader");
leaderselect.addEventListener("input", function() {
    leaderSelection();
    

});

    

//permet d'associer la fonction add_ship au bouton addship
const addMenuButton = document.getElementById("addshipbutton");
addMenuButton.addEventListener('click', add_ship);

//permet d'associer la fonction add_remote au bouton addremote
const addMenuRemoteButton = document.getElementById("addremotebutton");
addMenuRemoteButton.addEventListener('click', add_remote);




function hasher(){ //on va transformer tous les ids du ship pilote et upgrades séparés par la lettre "u", chaque info différente (pilot, upgrades, modifiers) est séparée par des x, puis chaque vaisseaux différents séparés par ",".
    hash = String(leaderObjectSelected['leaderid']) + ';';
    
    
    
    for(i = 0; i<shipquantity+1; i++) {
        
        if (pilot_list[i]['id'] === undefined) continue; // menu vaisseau sans pilote choisi
        let string_pilot_ID = String(pilot_list[i]['id']);
        hash = hash + string_pilot_ID +"u"; //
        
        for (let j = 0; j < upgradesSelected_Objects[i].length; j++){
            if (typeof upgradesSelected_Objects[i][j] === "object"){ //If it's not an object, it's a number equal to -1
                hash = hash + upgradesSelected_Objects[i][j]["id"] + "u"; // les u correspondent à un changement d'upgrade
            }
        }
        
        hash = hash.slice(0,-1); //on retire le u final
        hash = hash + "," ; // la virgule correspond à un changement de vaisseau
    }
    if (hash.endsWith(",")) hash = hash.slice(0,-1); // on retire la , en trop
    hash += ";"; //before introducing remotes, we mark it with ';'
    const remotesHash = []; // ;remote1ID'r'remote1quantity'r'remote2ID'r'remote2quantity...;
    for(i=0;i<remotequantity+1;i++){ // On rajoute les remotes
        if (remoteSelected_Objects[i][0]["id"] === undefined) continue; // menu remote sans remote choisi
        remotesHash.push(remoteSelected_Objects[i][0]["id"] + "r" + remoteSelected_Objects[i][1]);
    }
    hash = hash + remotesHash.join("r");
    hash = hash + ";" + language; //on ajoute la langue à la fin du code (une seule fois, même sans remote)
}


// we code the code function to display a popupwindow to get the squad code.
const linkToDisplayCode = document.getElementById('code');
const popupOverlay = document.getElementById('popupOverlay');
const linkToPrintSquad = document.getElementById('printsquad');
  const showPopupLink = document.getElementById('showPopupLink');
const closeBtn = document.getElementById('closeBtn');
  const copyBtn = document.getElementById('copyBtn');
let codeText = document.getElementById('codeText');


    function loadSquadwithCode(e) {
        e.preventDefault();
        loadingCode = document.getElementById('loadingCode');
        //we get the code and we turn it into an array (indexes)
        hash = loadingCode.value;
        indexes = hash.split(';'); //indexes = [leaderID,pilotsAndUpgradesString,RemotesString,language]
        pilotsAndUpgrades = indexes[1].split(','); // pilotsAndUpgrades=[pid1uuid1,pid2uuid1uuid2,...]
        /*for (k=0 ; k<pilotsAndUpgrades.length ; k++){
            if(pilotsAndUpgrades[k]==='undefined'){
                pilotsAndUpgrades.splice(k, 1);
            }
        }
        */
        //we select the leader in the menu, then we add the first ship
        leaderselect = document.getElementById("menu_leader");
        leaderselect.selectedIndex = indexes[0] ;
        leaderObjectSelected['leaderid'] = indexes[0];
        
        //we have to select the faction manually because, the function to do this is in scriptleader.js
        let factionval1 = leaders[leaderObjectSelected['leaderid']]["leaderfaction"][0];
        let factionval2 = leaders[leaderObjectSelected['leaderid']]["leaderfaction"][1];
        let factionval3 = leaders[leaderObjectSelected['leaderid']]["leaderfaction"][2];
        document.querySelector(".faction1").textContent = factionval1;
        document.getElementById("faction1logo").setAttribute("src",'img/'+factionval1+'mini.png') ;
        document.querySelector(".faction2").textContent = factionval2;
        document.getElementById("faction2logo").setAttribute("src",'img/'+factionval2+'mini.png') ;
        document.querySelector(".faction3").textContent = factionval3;
        document.getElementById("faction3logo").setAttribute("src",'img/'+factionval3+'mini.png') ;
        
        
        leaderSelection();
        
        add_ship();
        
        //then we take each entry in indexes which correspond to pilot ID and the upgrades equipped ID.
        //First We select the ship
        for(l=0 ; l<pilotsAndUpgrades.length ; l++){
            y=l;
            const pilotL = pilotsAndUpgrades[l].split('u'); //pilotL = [pilotID,upgrade1ID,upgrade2ID...]
            const shipSelected = pilots[pilotL[0]]['ship'];
            let shipMenu = document.getElementById('menu_ship_'+l);
            for (m=1 ; m<shipMenu.length ; m++){
                if(shipSelected === shipMenu.options[m].value){
                    shipMenu.selectedIndex = m;
                    
                    break;
                }
            }
            if(l<pilotsAndUpgrades.length){ //We have to add a new ship if it's not the last of the list
                add_ship();
            }
            select_pilot_list();
            //shipSelection(l-1);
            
            //then we select the pilot
            let pilotMenu = document.getElementById('menu_pilot_'+l);
            for (m=0 ; m<pilot_objects[l].length ; m++){
                if(parseInt(pilotL[0]) === pilot_objects[l][m]['id']){
                    pilotMenu.selectedIndex = m+1;
                    z=m+1; //we simulate the click by selecting x/y/z values. they are used in most of the functions
                    x=-1;
                    break;
                }
            }
            pilotSelection(l);
            
            //then we select the upgrades
            for (m=1 ; m<pilotL.length ; m++){
                
                //We'll look for the upgrade id in upgrade_ObjectsVal
                for (n=0 ; n<upgrades_Objects_Val[l].length ; n++){
                    x=n;
                    for(p=0 ; p<upgrades_Objects_Val[l][n].length ; p++){
                        if (parseInt(pilotL[m]) === upgrades_Objects_Val[l][n][p]['id']){
                            const menuToModify = document.getElementById('slot'+l+'_'+n);
                            menuToModify.selectedIndex = p+1;
                            z=p+1;
                            upgradesSelected_Objects[l][n] = upgrades_Objects_Val[l][n][p];
                            break;
                        }
                    }
                    
                }
                updateUpgradeCount(l);
                update_restricted_List(l);
                getLeaderObject();
            }
            
        }
        
        //we add the eventual remotes
        remotesString = indexes[2] ? indexes[2].split("r") : []; // remotesString=[remote1ID,remote1Qty,remote2ID,remote2Qty...] ; [] si pas de remote
        select_remote_list(); //fills remoteObject_available table
        for (let r = 0; r + 1 < remotesString.length; r += 2) { // on avance de 2 en 2 : un ID puis sa quantité
            const remoteID = Number(remotesString[r]);
            const remoteQty = Number(remotesString[r+1]);
            // index du remote dans le menu (l'index 0 est <Select Remote>)
            const indexMenu = remoteObject_available.findIndex((obj, idx) => idx > 0 && obj["id"] === remoteID);
            if (indexMenu === -1) {
                console.log("Remote " + remoteID + " introuvable ou non disponible pour cette faction : ignoré.");
                continue;
            }
            add_remote(); // crée le menu remote n° remotequantity
            // on reproduit ce que font les écouteurs 'input' des menus remote et quantité
            Ry = remotequantity;
            Rz = indexMenu;
            document.getElementById("menu_remote_"+Ry).selectedIndex = indexMenu;
            remoteSelected_Objects[Ry] = [remoteObject_available[indexMenu], 0];
            select_remoteQuantity_List(); // remplit le menu quantité selon max_per_squad
            document.getElementById("menu_remQuantity_"+Ry).selectedIndex = remoteQty;
            remoteSelected_Objects[Ry][1] = remoteQty;
            remoteSelection(Ry);
            checkRemoteModifier();
        }
    }
    

linkToDisplayCode.addEventListener('click', (e) => {
    e.preventDefault();
    popupOverlay.setAttribute('class','overlay');
    popupOverlay.style.display = 'flex';
    hasher();
    codeText.innerHTML = hash;
  });

  closeBtn.addEventListener('click', () => {
    popupOverlay.style.display = 'none';
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(codeText.innerText).then(() => {
      copyBtn.innerText = "Copié !";
      setTimeout(() => {
        copyBtn.innerText = "Copier";
      }, 2000);
    }).catch(err => {
      alert("Erreur de copie : " + err);
    });
  });

loadBtn.addEventListener('click', function(e) {
  
   loadSquadwithCode(e);
})

  // Permet de fermer la popup en cliquant hors de la fenêtre
  popupOverlay.addEventListener('click', (e) => {
    if (e.target === popupOverlay) {
      popupOverlay.style.display = 'none';
    }
  }
)



linkToPrintSquad.addEventListener('click', function(e){
    e.preventDefault();
    hasher();
window.location.href =  `print_squad.html?#${hash}`
})



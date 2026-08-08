const ItemsGrid = require('../grids/itemsGrid');

const columnGradient = (params) => {
    return {background: ''};
}

function renderSets(v) {
    return v;
}

function renderGear(v) {
    return v;
}

module.exports = {
    initialize: async () => {
        const getAllItemsResponse = await Api.getAllItems();
        const gridOptions = {
            defaultColDef: {
                width: 45,
                sortable: true,
                sortingOrder: ['desc', 'asc', null],
                cellStyle: columnGradient,
            },

            columnDefs: [
                {headerName: i18next.t('Set'), field: 'set', cellRenderer: (params) => renderSets(params.value)},
                {headerName: i18next.t('Gear'), field: 'gear', cellRenderer: (params) => renderGear(params.value)},
                {headerName: i18next.t('Rank'), field: 'rank', cellRenderer: (params) => i18next.t(params.value), width: 50},
                {headerName: i18next.t('Level'), field: 'level', filter: 'agNumberColumnFilter'},
                {headerName: 'DPS', valueGetter: (params) => computeDps(params.data)},
                {headerName: 'Tank', valueGetter: (params) => computeTank(params.data)},
                {headerName: 'HP Bruiser', valueGetter: (params) => computeHpBruiser(params.data)},
                {headerName: 'Def Bruiser', valueGetter: (params) => computeDefBruiser(params.data)},
                {headerName: 'Debuffer', valueGetter: (params) => computeDebuffer(params.data)},
                {headerName: 'Sell/Keep', valueGetter: (params) => computeSellKeep(params.data)},
            ],
            rowSelection: 'multiple',
            pagination: true,
            paginationPageSize: 100000,
            localeText: localeText,
            rowData: getAllItemsResponse.items,
        };

        let gridDiv = document.getElementById('gear-management-grid');
        new Grid(gridDiv, gridOptions);

        // copy event wiring from ItemsTab for actions
        document.getElementById('editGear').addEventListener("click", () => { ItemsTab && ItemsTab.initialize && ItemsTab.redraw && ItemsTab.redraw() });

    }
}

function s(val){
    return val || 0;
}

function computeDps(item){
    if(!item || !item.augmentedStats) return 0;
    const stats = item.augmentedStats;
    const atkValue = 3.46 / 39;
    const defValue = 4.99 / 31;
    const hpValue = 3.09 / 174;

    const hpOrDefPercent = Math.max(s(stats.healthPercent), s(stats.defensePercent));

    const val =
        s(stats.attackPercent) +
        s(stats.speed) * (8.0/4.0) +
        s(stats.critDamage) * (8.0/7.0) +
        s(stats.critRate) * (8.0/5.0) +
        s(stats.attack) * atkValue +
        0.5 * hpOrDefPercent;

    return Math.round(val*100)/100;
}

function computeTank(item){
    if(!item || !item.augmentedStats) return 0;
    const stats = item.augmentedStats;
    const atkValue = 3.46 / 39;
    const defValue = 4.99 / 31;
    const hpValue = 3.09 / 174;

    const val =
        s(stats.healthPercent) +
        s(stats.health) * hpValue +
        s(stats.defensePercent) +
        s(stats.defense) * defValue +
        s(stats.effectResistance) +
        s(stats.speed) * (8.0/4.0);

    return Math.round(val*100)/100;
}

function computeHpBruiser(item){
    if(!item || !item.augmentedStats) return 0;
    const stats = item.augmentedStats;
    const atkValue = 3.46 / 39;
    const defValue = 4.99 / 31;
    const hpValue = 3.09 / 174;

    const val =
        s(stats.healthPercent) +
        s(stats.health) * hpValue +
        s(stats.speed) * (8.0/4.0) +
        s(stats.critDamage) * (8.0/7.0) +
        s(stats.critRate) * (8.0/5.0) +
        0.5 * s(stats.defensePercent) +
        0.5 * s(stats.defense) * defValue;

    return Math.round(val*100)/100;
}

function computeDefBruiser(item){
    if(!item || !item.augmentedStats) return 0;
    const stats = item.augmentedStats;
    const atkValue = 3.46 / 39;
    const defValue = 4.99 / 31;
    const hpValue = 3.09 / 174;

    const val =
        s(stats.defensePercent) +
        s(stats.defense) * defValue +
        s(stats.speed) * (8.0/4.0) +
        s(stats.critDamage) * (8.0/7.0) +
        s(stats.critRate) * (8.0/5.0) +
        0.5 * s(stats.healthPercent) +
        0.5 * s(stats.health) * hpValue;

    return Math.round(val*100)/100;
}

function computeDebuffer(item){
    if(!item || !item.augmentedStats) return 0;
    const stats = item.augmentedStats;
    const atkValue = 3.46 / 39;
    const defValue = 4.99 / 31;
    const hpValue = 3.09 / 174;

    const val =
        s(stats.speed) * (8.0/4.0) +
        s(stats.healthPercent) +
        s(stats.defensePercent) +
        s(stats.effectiveness) +
        0.5 * s(stats.health) * hpValue +
        0.5 * s(stats.defense) * defValue;

    return Math.round(val*100)/100;
}

function computeSellKeep(item){
    if(!item) return 'Sell';
    const enhance = item.enhance || 0;
    const level = item.level || 0;

    let threshold = 21;
    if(enhance >=3 && enhance <=5) threshold = 27;
    else if(enhance >=6 && enhance <=8) threshold = 33;
    else if(enhance >=9 && enhance <=11) threshold = 39;
    else if(enhance >=12 && enhance <=14) threshold = 45;
    else if(enhance == 15 && level == 85) threshold = 51;

    const scores = [computeDps(item), computeTank(item), computeHpBruiser(item), computeDefBruiser(item), computeDebuffer(item)];
    const maxScore = Math.max(...scores);
    return maxScore >= threshold ? 'Keep' : 'Sell';
}

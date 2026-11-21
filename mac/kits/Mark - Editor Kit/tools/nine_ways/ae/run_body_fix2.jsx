var BODY_ONLY = ["B02_ONE_ENTITY", "B14_ASSET_STOCK", "B15_338", "B21_RE_VS_STOCK", "B34_TWO", "B35_GENERIC", "B39_BOOKS", "B06_LEVER", "B11_TEAM", "B09_500K", "B24_CCORP", "B31_VALUATION"];
var __r = $.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/build_body.jsx"));
var STILLS_DIR = "body2";
var STILLS = []; for (var __i = 0; __i < BODY_ONLY.length; __i++) { for (var __k = 1; __k <= app.project.numItems; __k++) { var __c = app.project.item(__k); if (__c instanceof CompItem && __c.name === BODY_ONLY[__i]) STILLS.push([__c.name, Math.max(0, __c.duration - 0.2)]); } }
new Folder("F:/Adobe PR X Claude/9 ways/_review/body2").create();
var __s = $.evalFile(new File("F:/Adobe PR X Claude/9 ways/_pipeline/ae/stills.jsx"));
__r + " || " + __s;

// nofade_lib.jsx -- client revision 2026-10-12: "remove all fade from the white bg animation where the portrait face is there".
// A1.stepify(comp): every layer Opacity ramp becomes an instant change (HOLD keys); position / scale motion is untouched.
//   appearing (value goes up)      -> switches at the START of the old ramp
//   disappearing mid-scene          -> switches at the START of the old ramp (pill hand-over, item swaps)
//   disappearing at the scene end   -> switches at the END of the old ramp (= the cut where the scene ends)
// Idempotent: ramps already shorter than 2 ms are left alone.
var A1 = A1 || {};
(function (A) {
    A.stepifyProp = function (prop, compDur) {
        var n = prop.numKeys; if (n < 2) return 0;
        var T = [], V = [], i, k;
        for (k = 1; k <= n; k++) { T.push(prop.keyTime(k)); V.push(prop.keyValue(k)); }
        var NT = [], NV = [], changed = 0;
        for (i = 0; i < n; i++) {
            NT.push(T[i]); NV.push(V[i]);
            if (i < n - 1 && Math.abs(V[i + 1] - V[i]) > 0.01 && (T[i + 1] - T[i]) > 0.002) {
                var appearing = V[i + 1] > V[i], atEnd = T[i + 1] >= compDur - 0.45;
                if (appearing || !atEnd) { NT.push(T[i] + 0.001); NV.push(V[i + 1]); }
                changed++;
            }
        }
        while (prop.numKeys > 0) prop.removeKey(prop.numKeys);
        prop.setValuesAtTimes(NT, NV);
        for (k = 1; k <= prop.numKeys; k++) { try { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.HOLD); } catch (e) {} }
        return changed;
    };
    A.stepify = function (comp) {
        var ramps = 0;
        for (var L = 1; L <= comp.numLayers; L++) {
            var p = comp.layer(L).property("Opacity");
            if (p && p.numKeys > 1) ramps += A.stepifyProp(p, comp.duration);
        }
        return ramps;
    };
    A.hasPortrait = function (comp) {
        for (var L = 1; L <= comp.numLayers; L++) { var l = comp.layer(L); try { if (l.source && l.source.name === "PORTRAIT_MASTER") return true; } catch (e) {} }
        return false;
    };
})(A1);

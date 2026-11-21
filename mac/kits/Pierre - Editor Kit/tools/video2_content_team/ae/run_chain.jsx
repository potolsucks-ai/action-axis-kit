// run several scene batches in one AE call; returns each batch's result (errors are caught per batch)
(function () {
    var B = ["scenes_b1.jsx", "scenes_b2.jsx", "scenes_b3.jsx", "scenes_b4.jsx", "scenes_b5.jsx", "scenes_b6.jsx", "scenes_b7.jsx", "scenes_b8.jsx", "scenes_b9.jsx", "scenes_b10.jsx", "scenes_b11.jsx", "scenes_hook.jsx"], o = [];
    for (var i = 0; i < B.length; i++) {
        try { o.push(B[i] + ": " + $.evalFile(new File("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/" + B[i]))); }
        catch (e) { o.push(B[i] + ": AE_EVAL_ERROR " + e + " line " + e.line); }
    }
    return o.join(" ### ");
})();

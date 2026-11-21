// gpu_info.jsx -- report the AE project's renderer and switch it to Mercury GPU (CUDA) when available (user 2026-10-21: "use GPU to be fast").
(function () {
    var before = "?", after = "?";
    try { before = String(app.project.gpuAccelType); } catch (e) { before = "err " + e; }
    try { if (app.project.gpuAccelType !== GpuAccelType.CUDA) app.project.gpuAccelType = GpuAccelType.CUDA; after = String(app.project.gpuAccelType); } catch (e2) { after = "err " + e2; }
    return "gpuAccelType " + before + " -> " + after + " (CUDA=" + GpuAccelType.CUDA + ", SOFTWARE=" + GpuAccelType.SOFTWARE + ")";
})();

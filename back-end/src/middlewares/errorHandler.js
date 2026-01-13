export function notFound(req, res, next) {
  res.status(404).json({ message: "Không tìm thấy API" });
}

export function errorHandler(err, req, res, next) {
  console.error(err);

  // Lỗi trùng key (unique) của MongoDB
  if (err && err.code === 11000) {
    return res.status(409).json({
      message: "Dữ liệu bị trùng (unique)",
      duplicate: err.keyValue,
    });
  }

  res.status(500).json({
    message: err.message || "Lỗi server",
  });
}

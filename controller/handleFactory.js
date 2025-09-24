const AppError = require("../errors/app-error");
const { catchAsync } = require("../utils/catchAsync");
const xlsx = require("xlsx");

const restoreData = (Model) =>
  catchAsync(async (req, res, next) => {
    const data = await Model.findOne({
      where: { id: req.params.id },
      paranoid: false,
    });
    if (!data) {
      return next(new AppError("Data not found!", 404));
    }
    await data.restore();
    return res.json({
      data,
    });
  });

const deleteData = (Model) =>
  catchAsync(async (req, res, next) => {
    const data = await Model.findOne({
      where: {
        id: req.params.id,
      },
    });
    if (!data) {
      return next(new AppError("Data not found!", 404));
    }

    await data.destroy({ user: req.user });
    return res.status(204).json({});
  });

const permanentlyDeleteData = (Model) =>
  catchAsync(async (req, res, next) => {
    const data = await Model.findOne({
      where: { id: req.params.id },
      paranoid: false,
    });
    if (!data) {
      return next(new AppError("Data not found!", 404));
    }
    await data.destroy({ force: true });

    return res.status(204).json({});
  });
const getData = (Model, include = []) =>
  catchAsync(async (req, res, next) => {
    const data = await Model.findOne({ where: { id: req.params.id }, include });
    if (!data) return next(new AppError("Data not found!", 404));
    return res.json({ data });
  });

const importByExcel = (Model) =>
  catchAsync(async (req, res, next) => {
    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });

    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = xlsx.utils.sheet_to_json(sheet);
    console.log(jsonData);

    const data = await Model.bulkCreate(jsonData);
    return res.json({ data });
  });
module.exports = {
  restoreData,
  deleteData,
  permanentlyDeleteData,
  getData,
  importByExcel,
};

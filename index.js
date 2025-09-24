const app = require("./app");
const db = require("./models");

const PORT = process.env.PORT || 8080;

db.sequelize
  .authenticate()
  .then(async () => {
    // httpServer.listen(PORT, () => {
    //   console.log(`server started ${PORT}`);
    // });
    console.log("Connection has been established successfully.");

    app.listen(PORT, () => {
      console.log(`Server started with ${PORT} port`);
    });
  })
  .catch((error) => {
    console.error("Unable to connect to the database:", error);
  });

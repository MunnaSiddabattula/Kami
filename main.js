const sketch = require("./sketch");

const main = function () {
  const app = sketch.createSketch();

  app.start();

  while (app.running()) {
    app.update();
    app.draw();
  }

  app.stop();
};

main();

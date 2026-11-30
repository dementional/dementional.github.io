import Theme from "./Functionalities/Theme.js";
import Content from "./Functionalities/Content.js";
import Samples from "./Functionalities/Samples.js";
import Rail from "./Functionalities/Rail.js";
import Copy from "./Functionalities/Copy.js";
import Collapse from "./Functionalities/Collapse.js";
import Face from "./Functionalities/Face.js";
import Bounce from "./Functionalities/Bounce.js";
import Seeds from "./Functionalities/Seeds.js";
import Lightbox from "./Functionalities/Lightbox.js";
import Videos from "./Functionalities/Videos.js";

const FUNCTIONALITIES = [Theme, Content, Samples, Rail, Copy, Collapse, Face, Bounce, Seeds, Lightbox, Videos];

for (const functionality of FUNCTIONALITIES) functionality.init();

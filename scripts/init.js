import Theme from "./Functionalities/Theme.js";
import Content from "./Functionalities/Content.js";
import Samples from "./Functionalities/Samples.js";
import Rail from "./Functionalities/Rail.js";
import Copy from "./Functionalities/Copy.js";
import Collapse from "./Functionalities/Collapse.js";
import Face from "./Functionalities/Face.js";
import Seeds from "./Functionalities/Seeds.js";
import Lightbox from "./Functionalities/Lightbox.js";
import Videos from "./Functionalities/Videos.js";
import Links from "./Functionalities/Links.js";
import Fireflies from "./Functionalities/Fireflies.js";
import Reveal from "./Functionalities/Reveal.js";
import Vouches from "./Functionalities/Vouches.js";
import Login from "./Functionalities/Login.js";
import VouchForm from "./Functionalities/VouchForm.js";
import VouchAdmin from "./Functionalities/VouchAdmin.js";

const FUNCTIONALITIES = [Theme, Content, Samples, Rail, Copy, Collapse, Face, Seeds, Lightbox, Videos, Links, Fireflies, Reveal, Vouches, Login, VouchForm, VouchAdmin];

for (const functionality of FUNCTIONALITIES) functionality.init();

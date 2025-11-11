import Home from './pages/Home';
import ProjectScenes from './pages/ProjectScenes';
import SceneEditor from './pages/SceneEditor';
import PuppetManager from './pages/PuppetManager';
import RenderQueue from './pages/RenderQueue';
import Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "ProjectScenes": ProjectScenes,
    "SceneEditor": SceneEditor,
    "PuppetManager": PuppetManager,
    "RenderQueue": RenderQueue,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: Layout,
};
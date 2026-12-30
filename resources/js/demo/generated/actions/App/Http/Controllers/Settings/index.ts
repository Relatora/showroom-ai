import ProfileController from './ProfileController'
import SecurityController from './SecurityController'
import McpTokenController from './McpTokenController'

const Settings = {
    ProfileController: Object.assign(ProfileController, ProfileController),
    SecurityController: Object.assign(SecurityController, SecurityController),
    McpTokenController: Object.assign(McpTokenController, McpTokenController),
}

export default Settings
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "NOVA-OS-Android"
include(
    ":nova-design-tokens",
    ":nova-launcher",
    ":nova-settings",
    ":nova-calculator",
    ":nova-files"
)

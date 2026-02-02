export interface Theme {
    colors: {
        primary: string
        secondary: string
    }
    meta: {
        title: string
        description: string
    }
    assets: {
        logo: string
        loginBanner: string
    }
    typography: {
        fontFamily: string
        headingFont: string
    }
}

import {Component, computed, inject, signal} from "@angular/core"
import {Router, RouterLink, RouterLinkActive, RouterOutlet} from "@angular/router"
import {CommonModule} from "@angular/common"
import {Auth} from "../../core/auth/auth"

interface MenuItem {
  title: string
  route: string
  icon: string
  roles: string[]
}

@Component({
  selector: "app-dashboard-layout",
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: "./dashboard-layout.html",
})
export class DashboardLayoutComponent {
  authService = inject(Auth)
  private router = inject(Router)

  // State signals
  sidebarOpen = signal(true)
  userMenuOpen = signal(false)

  // Menu configuration
  menuItems: MenuItem[] = [

    {
      title: "Dashboard",
      route: "/dashboard",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
      roles: ["admin", "manager", "client"],
    },
    {
      title: "Clients",
      route: "/dashboard/client",
      icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
      roles: ["admin", "manager"],
    },
    {
      title: "Colis",
      route: "/colis",
      icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
      roles: ["admin", "manager"],
    },
    {
      title: "Reports",
      route: "/reports",
      icon: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
      roles: ["admin", "manager"],
    },
    {
      title: "Settings",
      route: "/settings",
      icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
      roles: ["admin", "manager", "client"],
    },
  ]

  filteredMenu = computed(() => {
    let role = this.userRole().trim().toLowerCase() // "admin
    return this.menuItems.filter((item) => item.roles.includes(role))
  })

  userName = computed(() => {
    return this.authService.getRole() || "User"
  })

  userRole = computed(() => {
    return this.authService.getRole() || "guest"
  })

  isLoggedIn = computed(() => {
    return this.authService.isLoggedIn()
  })

  toggleSidebar() {
    this.sidebarOpen.update((open) => !open)
  }

  toggleUserMenu() {
    this.userMenuOpen.update((open) => !open)
  }

  logout() {
    this.authService.logout()
    this.router.navigate(["/login"])
  }
}

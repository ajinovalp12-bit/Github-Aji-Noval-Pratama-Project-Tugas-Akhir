import { Link, usePage } from '@inertiajs/react';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarFooter,
} from '@/components/ui/sidebar';
import { NavUser } from '@/components/nav-user';
import {
    LayoutDashboard,
    Tags,
    Package,
    Wrench,
    ShoppingCart,
    CreditCard,
    Users,
    FileBarChart,
    Settings,
} from 'lucide-react';

const menuItems = [
    { title: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { title: 'Kategori Produk', href: '/admin/kategori', icon: Tags },
    { title: 'Data Produk', href: '/admin/produk', icon: Package },
    { title: 'Data Jasa', href: '/admin/jasa', icon: Wrench },
    { title: 'Pesanan', href: '/admin/pesanan', icon: ShoppingCart },
    { title: 'Pembayaran', href: '/admin/pembayaran', icon: CreditCard },
    { title: 'Pelanggan', href: '/admin/pelanggan', icon: Users },
    { title: 'Laporan', href: '/admin/laporan', icon: FileBarChart },
    { title: 'Pengaturan', href: '/admin/pengaturan', icon: Settings },
];

export default function AdminSidebar() {
    const { url } = usePage();

    return (
        <Sidebar
            collapsible="icon"
            className="border-r border-gray-200 bg-white"
        >
            <SidebarHeader className="flex min-h-20 justify-center border-b border-gray-200 px-3 py-4">
                <Link
                    href="/admin/dashboard"
                    className="flex min-w-0 items-center justify-center"
                    aria-label="CV Cahaya Indo Proteksi"
                >
                    <img
                        src="/images/logo-cahaya-indo-proteksi.png"
                        alt="Logo CV Cahaya Indo Proteksi"
                        className="h-auto w-full max-w-[190px] object-contain group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:object-contain"
                    />
                </Link>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel className="px-3 text-xs font-semibold tracking-wider text-gray-400 uppercase group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
                        Menu Utama
                    </SidebarGroupLabel>

                    <SidebarGroupContent>
                        <SidebarMenu>
                            {menuItems.map((item) => {
                                const isActive =
                                    url.split('?')[0] === item.href;

                                return (
                                    <SidebarMenuItem key={item.href}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive}
                                            tooltip={item.title}
                                            className={
                                                isActive
                                                    ? 'bg-red-50 font-semibold text-red-600 hover:bg-red-50 hover:text-red-600'
                                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                            }
                                        >
                                            <Link href={item.href}>
                                                <item.icon size={19} />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-gray-200 p-2">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

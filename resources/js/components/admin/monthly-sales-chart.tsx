import type { ApexOptions } from 'apexcharts';
import ReactApexChart from 'react-apexcharts';

interface MonthlySalesChartProps {
    dataGrafik: number[];
}

export default function MonthlySalesChart({
    dataGrafik,
}: MonthlySalesChartProps) {
    const monthKeys = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'Mei',
        'Jun',
        'Jul',
        'Agu',
        'Sep',
        'Okt',
        'Nov',
        'Des',
    ];

    const options: ApexOptions = {
        colors: ['#DC2626'],
        chart: {
            fontFamily: 'Outfit, sans-serif',
            type: 'bar',
            height: 250,
            toolbar: { show: false },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '38%',
                borderRadius: 8,
                borderRadiusApplication: 'around',
            },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: { show: false },
        xaxis: {
            categories: monthKeys,
            axisBorder: { show: false },
            axisTicks: { show: false },
        },
        yaxis: {
            labels: {
                formatter: (value: number) =>
                    `Rp${new Intl.NumberFormat('id-ID', {
                        notation: 'compact',
                    }).format(value)}`,
            },
        },
        grid: {
            borderColor: '#F3F4F6',
            strokeDashArray: 0,
        },
        tooltip: {
            y: {
                formatter: (value: number) =>
                    `Rp${new Intl.NumberFormat('id-ID').format(value)}`,
            },
        },
    };

    const series = [
        {
            name: 'Penjualan',
            data: dataGrafik,
        },
    ];

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800">
                    Grafik Penjualan Bulanan
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Ringkasan penjualan tahun berjalan
                </p>
            </div>

            <div className="max-w-full overflow-x-auto">
                <div className="min-w-[650px] xl:min-w-full">
                    <ReactApexChart
                        options={options}
                        series={series}
                        type="bar"
                        height={250}
                    />
                </div>
            </div>
        </div>
    );
}

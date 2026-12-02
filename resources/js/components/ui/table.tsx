
import * as React from 'react';

export function Table({
    className = '',
    ...props
}: React.ComponentProps<'table'>) {
    return (
        <div className="relative w-full overflow-x-auto">
            <table
                className={`w-full caption-bottom text-sm ${className}`}
                {...props}
            />
        </div>
    );
}

export function TableHeader({
    className = '',
    ...props
}: React.ComponentProps<'thead'>) {
    return (
        <thead
            className={`[&_tr]:border-b [&_tr]:border-gray-100 ${className}`}
            {...props}
        />
    );
}

export function TableBody({
    className = '',
    ...props
}: React.ComponentProps<'tbody'>) {
    return (
        <tbody
            className={`[&_tr:last-child]:border-0 ${className}`}
            {...props}
        />
    );
}

export function TableRow({
    className = '',
    ...props
}: React.ComponentProps<'tr'>) {
    return (
        <tr
            className={`border-b border-gray-100 transition-colors hover:bg-gray-50 ${className}`}
            {...props}
        />
    );
}

export function TableHead({
    className = '',
    ...props
}: React.ComponentProps<'th'>) {
    return (
        <th
            className={`h-12 px-4 text-left align-middle text-xs font-medium text-gray-500 ${className}`}
            {...props}
        />
    );
}

export function TableCell({
    className = '',
    ...props
}: React.ComponentProps<'td'>) {
    return (
        <td
            className={`px-4 py-4 align-middle text-sm text-gray-600 ${className}`}
            {...props}
        />
    );
}

// Базовые задачи, которые видят все посетители сайта по умолчанию
const defaultTasks = [
    {
        id: 'net-1',
        category: 'Network',
        title: 'SSRF и внутренний балансировщик',
        points: 100,
        description: 'При аудите реверс-прокси Nginx мы перехватили кусок конфигурации upstream-серверов. Определи внутренний приватный IPv4-адрес скрытого админ-интерфейса и оберни его в формат flag{IP}.',
        artifact: `upstream internal_admin {\n    # Internal management panel (isolated VLAN 42)\n    server 172.16.42.99:8080;\n}\n\nserver {\n    listen 80;\n    location /admin {\n        allow 10.0.0.0/8;\n        deny all;\n        proxy_pass http://internal_admin;\n    }\n}`,
        hash: '67da1ab62fb28a35fe94579b2e49314941bcf86aa1f385831d7b60b9e50f5f16'
    },
    {
        id: 'linux-1',
        category: 'Linux',
        title: 'Повышение привилегий через SUID',
        points: 150,
        description: 'Ты получил шелл от имени обычного пользователя www-data. Поиск файлов с SUID-битом (find / -perm -4000 2>/dev/null) выдал нестандартный системный бинарник. Какой вектор эксплуатации (согласно GTFOBins) дает root? Формат флага: flag{pr1v3sc_v14_su1d_ИМЯ_УТИЛИТЫ}',
        artifact: `-rwsr-xr-x 1 root root 55528 Mar 14 10:12 /usr/bin/passwd\n-rwsr-xr-x 1 root root 44784 Mar 14 10:12 /usr/bin/newgrp\n-rwsr-xr-x 1 root root 198432 Feb 20 08:45 /usr/bin/find\n-rwsr-xr-x 1 root root 88464 Mar 14 10:12 /usr/bin/chsh`,
        hash: '77584fe7b97fb65025780d3b7927c7e2d70fcdb139e9999d1e83a32bdc7776e8'
    },
    {
        id: 'cloud-1',
        category: 'Cloud & CI/CD',
        title: 'Утечка секрета в Kubernetes Manifest',
        points: 200,
        description: 'DevOps-инженер по ошибке закоммитил YAML-манифест Kubernetes Secret в публичный репозиторий. Декодируй значение пароля базы данных из манифеста и оберни в flag{...}.',
        artifact: `apiVersion: v1\nkind: Secret\nmetadata:\n  name: prod-postgres-creds\n  namespace: production\ntype: Opaque\ndata:\n  DB_USER: cG9zdGdyZXM=\n  DB_PASS: UzNjcjN0X1ByMGRfREJfUDRzc3cwcmQh`,
        hash: 'bfcc21aea06ab7f92853adb5282050bbb5587c995e4bb0ca52a059ac9938a81a'
    },
    {
        id: 'cicd-1',
        category: 'Cloud & CI/CD',
        title: 'Бэкдор в цепочке поставок (Supply Chain)',
        points: 250,
        description: 'Сканер безопасности на продакшн-сервере с Ubuntu/Debian обнаружил скомпрометированную версию библиотеки сжатия liblzma (5.6.0 / 5.6.1), внедряющую бэкдор в sshd. Укажи номер этой знаменитой уязвимости в формате: flag{CVE-ГОД-НОМЕР_xz_b4ckd00r}',
        artifact: `$ ldd /usr/sbin/sshd | grep lzma\n    liblzma.so.5 => /lib/x86_64-linux-gnu/liblzma.so.5 (0x00007f8a1c200000)\n$ strings /lib/x86_64-linux-gnu/liblzma.so.5 | grep "5.6.1"\n    5.6.1-dirty`,
        hash: '9654c445e026dfaee70e706839f7597ff8a30384566dd8d25b321a8056e01cf9'
    },
    {
        id: 'cont-1',
        category: 'Containers',
        title: 'Побег из Docker-контейнера',
        points: 300,
        description: 'Аудит docker-compose.yml показал критическую ошибку изоляции: контейнер запущен с флагом privileged и проброшенным сокетом демона Docker внутрь, что позволяет примонтировать диск хоста (/) и получить root. Собери флаг из типа атаки: flag{c0nt41n3r_3sc4p3_r00t}',
        artifact: `services:\n  monitoring-agent:\n    image: alpine:latest\n    privileged: true\n    pid: "host"\n    volumes:\n      - /var/run/docker.sock:/var/run/docker.sock`,
        hash: 'e689dae27d194f7e4ec90e72543584bc65e2966ae222f731663620db9cd731df'
    }
];

// Функция загрузки актуального списка (из админки в localStorage или из defaultTasks)
function getTasks() {
    const saved = localStorage.getItem('infra_ctf_tasks');
    return saved ? JSON.parse(saved) : defaultTasks;
}

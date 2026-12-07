
        // Smooth scroll for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);

                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            });
        });

        // Add scroll animation to elements
        const scrollElements = document.querySelectorAll('.scroll-fade');

        const elementInView = (el, dividend = 1) => {
            const elementTop = el.getBoundingClientRect().top;
            return (
                elementTop <= (window.innerHeight || document.documentElement.clientHeight) / dividend
            );
        };

        const displayScrollElement = (element) => {
            element.classList.add('visible');
        };

        const handleScrollAnimation = () => {
            scrollElements.forEach((el) => {
                if (elementInView(el, 1.25)) {
                    displayScrollElement(el);
                }
            });
        };

        window.addEventListener('scroll', () => {
            handleScrollAnimation();
        });

        // Copy bank account number to clipboard
        const copyBtn = document.querySelector('.copy-btn');
        if (copyBtn) {
            copyBtn.addEventListener('click', function() {
                const accountNumber = '106537259839';
                navigator.clipboard.writeText(accountNumber).then(() => {
                    alert('Nomor rekening Bank Jago berhasil disalin: 1065 3725 9839 (a.n. Asep Safrudin)');
                }).catch(err => {
                    console.error('Gagal menyalin: ', err);
                });
            });
        }

        // Gallery Slideshow
        document.addEventListener('DOMContentLoaded', () => {
            const slides = document.querySelectorAll('.gallery-slide');
            const prevBtn = document.querySelector('.gallery-prev');
            const nextBtn = document.querySelector('.gallery-next');
            let currentSlide = 0;

            function showSlide(n) {
                if (slides.length === 0) return;
                slides.forEach(slide => slide.classList.remove('active'));
                slides[n].classList.add('active');
            }

            function nextSlide() {
                if (slides.length === 0) return;
                currentSlide = (currentSlide + 1) % slides.length;
                showSlide(currentSlide);
            }

            function prevSlide() {
                if (slides.length === 0) return;
                currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                showSlide(currentSlide);
            }

            if(slides.length > 0) {
                showSlide(currentSlide);
                prevBtn.addEventListener('click', prevSlide);
                nextBtn.addEventListener('click', nextSlide);

                // Optional: Auto-play, uncomment the line below
                // setInterval(nextSlide, 5000); 
            }
        });

        // =========================================================================
        // Hidrasi Data Keuangan RT Dinamis (Sumber Kanonik Database GHS Keuangan)
        // =========================================================================
        (function() {
            function formatRupiah(num) {
                if (num === null || num === undefined || isNaN(num)) return 'Rp0';
                var val = Math.round(Number(num));
                return 'Rp' + val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
            }

            function formatTanggalIndo(strDate) {
                if (!strDate) return '-';
                var parts = strDate.split('-');
                if (parts.length < 3) return strDate;
                var bulanMap = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                var idx = parseInt(parts[1], 10) - 1;
                return parts[2] + ' ' + (bulanMap[idx] || parts[1]) + ' ' + parts[0];
            }

            function renderFinanceSection(data) {
                if (!data) return;

                // 1. Update Badge Waktu
                var updateTextEl = document.getElementById('finance-update-text');
                if (updateTextEl && data.updated_at) {
                    updateTextEl.textContent = 'Update: ' + data.updated_at;
                }

                // 2. Update 4 Metrik Utama
                var saldoEl = document.getElementById('stat-saldo-kas');
                if (saldoEl && data.saldo_kas !== undefined) {
                    saldoEl.textContent = formatRupiah(data.saldo_kas);
                }

                var saldoSubEl = document.getElementById('stat-saldo-sub');
                if (saldoSubEl) {
                    var cash = (data.saldo_cash !== undefined) ? data.saldo_cash : data.saldo_kas;
                    var digital = data.saldo_digital || 0;
                    saldoSubEl.textContent = '💵 Tunai: ' + formatRupiah(cash) + ' | 💳 Bank Jago: ' + formatRupiah(digital);
                }

                var masukEl = document.getElementById('stat-total-masuk');
                if (masukEl && data.total_pemasukan !== undefined) {
                    masukEl.textContent = formatRupiah(data.total_pemasukan);
                }

                var subMasukEl = document.getElementById('stat-sub-masuk');
                if (subMasukEl && data.count_pemasukan !== undefined) {
                    subMasukEl.textContent = data.count_pemasukan + ' transaksi setoran iuran warga';
                }

                var keluarEl = document.getElementById('stat-total-keluar');
                if (keluarEl && data.total_pengeluaran !== undefined) {
                    keluarEl.textContent = formatRupiah(data.total_pengeluaran);
                }

                var subKeluarEl = document.getElementById('stat-sub-keluar');
                if (subKeluarEl && data.count_pengeluaran !== undefined) {
                    subKeluarEl.textContent = data.count_pengeluaran + ' mutasi realisasi anggaran RT';
                }

                var wargaCountEl = document.getElementById('stat-warga-count');
                var wargaSubEl = document.getElementById('stat-warga-sub');
                if (data.warga) {
                    if (wargaCountEl) wargaCountEl.textContent = (data.warga.dihuni || 62) + ' / ' + (data.warga.total || 73);
                    if (wargaSubEl) wargaSubEl.textContent = (data.warga.dihuni || 62) + ' Rumah Dihuni, ' + (data.warga.kosong || 11) + ' Kavling Kosong';
                }

                // 3. Update Breakdown Kategori Pengeluaran
                var headerBelanja = document.getElementById('finance-total-belanja-header');
                if (headerBelanja && data.total_pengeluaran !== undefined) {
                    headerBelanja.textContent = 'Total: ' + formatRupiah(data.total_pengeluaran);
                }

                var catContainer = document.getElementById('finance-categories-container');
                if (catContainer && Array.isArray(data.kategori_pengeluaran) && data.kategori_pengeluaran.length > 0) {
                    var totalExpense = data.total_pengeluaran || 1;
                    var catHtml = '';
                    data.kategori_pengeluaran.forEach(function(item) {
                        var percent = ((item.total / totalExpense) * 100).toFixed(1);
                        catHtml += '<div class="cat-progress-item">' +
                            '<div class="cat-header">' +
                            '<span class="cat-name">' + item.kategori + '</span>' +
                            '<span class="cat-amount">' + formatRupiah(item.total) + ' (' + percent + '%)</span>' +
                            '</div>' +
                            '<div class="progress-track"><div class="progress-fill" style="width: ' + percent + '%;"></div></div>' +
                            '</div>';
                    });
                    catContainer.innerHTML = catHtml;
                }

                // 4. Update 8 Transaksi Terakhir
                var tbody = document.getElementById('finance-tx-tbody');
                if (tbody && Array.isArray(data.transaksi_terbaru) && data.transaksi_terbaru.length > 0) {
                    var txHtml = '';
                    var txSlice = data.transaksi_terbaru.slice(0, 8);
                    txSlice.forEach(function(tx) {
                        var isKeluar = (tx.jenis === 'Pengeluaran');
                        var badgeClass = isKeluar ? 'tx-badge-keluar' : 'tx-badge-masuk';
                        var nominalColor = isKeluar ? '#c62828' : '#1b5e20';
                        var prefix = isKeluar ? '-' : '+';
                        var uraianText = tx.uraian || tx.kategori || 'Transaksi Kas';
                        var katLower = (tx.kategori || '').toLowerCase();
                        var isIuranAtauTarikan = katLower.indexOf('iuran') !== -1 || katLower.indexOf('tarikan') !== -1;
                        if (!isIuranAtauTarikan && tx.nama_warga && tx.nama_warga !== 'Petugas Keamanan' && tx.nama_warga !== 'Petugas Kebersihan') {
                            if (!uraianText.toUpperCase().includes(tx.nama_warga.toUpperCase())) {
                                uraianText += ' (' + tx.nama_warga + ')';
                            }
                        }
                        var metode = tx.metode_kas ? (' ' + tx.metode_kas) : '';

                        txHtml += '<tr>' +
                            '<td>' + formatTanggalIndo(tx.tanggal) + '</td>' +
                            '<td>' + uraianText + '<br><span class="tx-badge ' + badgeClass + '">' + tx.jenis + metode + '</span></td>' +
                            '<td style="color: ' + nominalColor + '; font-weight: 700;">' + prefix + formatRupiah(tx.nominal) + '</td>' +
                            '</tr>';
                    });
                    tbody.innerHTML = txHtml;
                }

                // 5. Update Link Portal jika ada URL aktif
                if (data.portal_url) {
                    var targetUrl = data.portal_url;
                    // Normalisasi: cegah cache alamat trycloudflare lama
                    if (targetUrl.indexOf('trycloudflare.com') !== -1) {
                        targetUrl = 'https://ghs.supd2.net';
                    }
                    var portalLinks = document.querySelectorAll('.live-portal-link');
                    portalLinks.forEach(function(link) {
                        link.href = targetUrl;
                    });
                }
            }

            // Inisialisasi: Render langsung dari finance_data.js (sinkron/cepat)
            if (window.GHS_FINANCE_DATA) {
                renderFinanceSection(window.GHS_FINANCE_DATA);
            }

            // ==============================================================
            // Statistik Kependudukan (agregat saja, tanpa PII)
            // ==============================================================
            var KATEGORI_LABEL = {
                balita: 'Balita',
                anak_sekolah: 'Anak Sekolah',
                remaja: 'Remaja',
                produktif: 'Produktif',
                lansia: 'Lansia'
            };
            var RENTANG_LABEL = {
                '0-4': '0–4 th', '5-6': '5–6 th', '7-12': '7–12 th',
                '13-15': '13–15 th', '16-18': '16–18 th',
                '19-59': '19–59 th', '60+': '60+ th'
            };

            function renderPopulasiData(data) {
                if (!data) return;
                var setText = function(id, val) {
                    var el = document.getElementById(id);
                    if (el) el.textContent = val;
                };

                setText('populasi-update-text', 'Update: ' + (data.updated_at || '—'));
                setText('populasi-total', data.total_jiwa != null ? data.total_jiwa : '—');
                setText('populasi-total-sub',
                    (data.total_kk != null ? data.total_kk + ' KK terdata' : 'dari KK terdata'));

                var total = data.total_jiwa || 0;
                var pct = function(n) {
                    return total > 0 ? Math.round((n / total) * 100) + '%' : '';
                };
                setText('populasi-laki', data.laki_laki != null ? data.laki_laki : '—');
                setText('populasi-laki-sub', pct(data.laki_laki || 0) + ' dari total');
                setText('populasi-perempuan', data.perempuan != null ? data.perempuan : '—');
                setText('populasi-perempuan-sub', pct(data.perempuan || 0) + ' dari total');

                var kategoriEl = document.getElementById('populasi-kategori');
                if (kategoriEl && data.kategori_usia) {
                    var maxKat = Math.max.apply(null,
                        Object.keys(data.kategori_usia).map(function(k) {
                            return data.kategori_usia[k];
                        }).concat([1]));
                    kategoriEl.innerHTML = Object.keys(KATEGORI_LABEL).map(function(k) {
                        var n = data.kategori_usia[k] || 0;
                        var w = Math.round((n / maxKat) * 100);
                        return '<div class="population-bar-row">' +
                            '<span class="nama">' + KATEGORI_LABEL[k] + '</span>' +
                            '<span class="bar"><span style="width:' + w + '%"></span></span>' +
                            '<span class="nilai">' + n + '</span>' +
                            '</div>';
                    }).join('');
                }

                var rentangEl = document.getElementById('populasi-rentang');
                if (rentangEl && data.sebaran_rentang) {
                    var maxRen = Math.max.apply(null,
                        Object.keys(data.sebaran_rentang).map(function(k) {
                            return data.sebaran_rentang[k];
                        }).concat([1]));
                    rentangEl.innerHTML = Object.keys(RENTANG_LABEL).map(function(k) {
                        var n = data.sebaran_rentang[k] || 0;
                        var w = Math.round((n / maxRen) * 100);
                        return '<div class="population-bar-row">' +
                            '<span class="nama">' + RENTANG_LABEL[k] + '</span>' +
                            '<span class="bar"><span style="width:' + w + '%"></span></span>' +
                            '<span class="nilai">' + n + '</span>' +
                            '</div>';
                    }).join('');
                }

                if (data.sumber) {
                    setText('populasi-sumber-note', ' Sumber: ' + data.sumber + '.');
                }
            }

            // Render sinkron dari population_data.js bila tersedia
            if (window.GHS_POPULATION_DATA) {
                renderPopulasiData(window.GHS_POPULATION_DATA);
            }

            // ==============================================================
            // Informasi Komunitas Non-PII (Ronda 4 minggu, Kerja Bakti, Iuran)
            // ==============================================================
            function buildScheduleRow(label, value) {
                var row = document.createElement('div');
                row.className = 'schedule-detail';
                var spanL = document.createElement('span');
                spanL.textContent = label;
                var spanR = document.createElement('span');
                spanR.textContent = value;
                row.appendChild(spanL);
                row.appendChild(spanR);
                return row;
            }

            function renderCommunityData(data) {
                if (!data) return;
                var setText = function(id, val) {
                    var el = document.getElementById(id);
                    if (el && val != null) el.textContent = val;
                };

                // Pengumuman Kerja Bakti
                var agendaKb = (data.kerja_bakti && data.kerja_bakti.agenda_mendatang) || [];
                if (agendaKb.length > 0) {
                    var ag = agendaKb[0];
                    setText('ann-kb-date', formatTanggalIndo(ag.tanggal));
                    setText('ann-kb-title', ag.judul);
                    setText('ann-kb-desc',
                        'Jadwal: ' + ag.jam + ' di ' + ag.lokasi + ' (' + ag.cakupan_label + ').');
                }

                // Pengumuman & Jadwal Ronda 4 Minggu
                var ronda = data.ronda || {};
                var jadwalRonda = ronda.jadwal_4_minggu || [];
                if (jadwalRonda.length > 0) {
                    var r0 = jadwalRonda[0];
                    setText('ann-ronda-date', formatTanggalIndo(r0.tanggal));
                    setText('ann-ronda-title', 'Jadwal Ronda: ' + r0.nama_tim);
                    setText('ann-ronda-desc',
                        'Sabtu ' + formatTanggalIndo(r0.tanggal) + ' (' + r0.jam + ') — Giliran ' + r0.blok + '.');

                    var rondaEl = document.getElementById('schedule-ronda-details');
                    if (rondaEl) {
                        rondaEl.innerHTML = '';
                        rondaEl.appendChild(buildScheduleRow('Waktu Jaga', ronda.jam || '22:00 – 04:30 WIB'));
                        jadwalRonda.slice(0, 4).forEach(function(item) {
                            rondaEl.appendChild(
                                buildScheduleRow(formatTanggalIndo(item.tanggal), item.nama_tim + ' (' + item.blok + ')')
                            );
                        });
                    }
                }

                // Jadwal Kegiatan (Kerja Bakti + Rutin)
                var kegEl = document.getElementById('schedule-kegiatan-details');
                if (kegEl) {
                    kegEl.innerHTML = '';
                    if (agendaKb.length > 0) {
                        agendaKb.slice(0, 3).forEach(function(ag) {
                            kegEl.appendChild(buildScheduleRow(ag.judul, formatTanggalIndo(ag.tanggal) + ' (' + ag.jam + ')'));
                        });
                    } else {
                        kegEl.appendChild(buildScheduleRow('Kerja Bakti', 'Menunggu jadwal pengurus'));
                    }
                    kegEl.appendChild(buildScheduleRow('Rapat Warga', 'Akhir bulan / sesuai undangan'));
                    kegEl.appendChild(buildScheduleRow('Posyandu', 'Rutin bulanan'));
                }

                // Ketentuan Iuran & Denda
                if (data.ketentuan_iuran) {
                    setText('payment-total-note',
                        'Total Iuran Bulanan: ' + formatRupiah(data.ketentuan_iuran.nominal_bulanan || 70000) + ' / bulan');
                    setText('payment-due-note',
                        'Jendela pembayaran resmi: ' + (data.ketentuan_iuran.jendela_jatuh_tempo || 'Tgl 25 – Tgl 2 bulan berikutnya') + '.');
                }
                if (data.kerja_bakti) {
                    setText('payment-denda-kb', formatRupiah(data.kerja_bakti.denda_alpha || 20000));
                }

                // Ringkasan Pengurus & BAST Kas
                if (data.pengurus) {
                    setText('pengurus-bendahara-name', data.pengurus.bendahara);
                    var st = data.pengurus.serah_terima_terakhir;
                    if (st) {
                        setText('serah-terima-box',
                            '📋 ' + st.nomor_bast + ' (' + formatTanggalIndo(st.tanggal) + ')');
                        setText('serah-terima-desc',
                            'Saldo awal serah terima kas ' + formatRupiah(st.saldo_serah_terima) + '. ' + (st.catatan || ''));
                    }
                }

                if (data.portal_url) {
                    document.querySelectorAll('.live-portal-link-pengaduan').forEach(function(link) {
                        link.href = data.portal_url.replace(/\/$/, '') + '/#/pengaduan';
                    });
                }
            }

            if (window.GHS_COMMUNITY_DATA) {
                renderCommunityData(window.GHS_COMMUNITY_DATA);
            }

            document.addEventListener('DOMContentLoaded', function() {
                if (window.GHS_FINANCE_DATA) {
                    renderFinanceSection(window.GHS_FINANCE_DATA);
                }
                fetch('data/finance_summary.json?v=' + Date.now())
                    .then(function(res) {
                        if (!res.ok) throw new Error('HTTP ' + res.status);
                        return res.json();
                    })
                    .then(function(data) {
                        renderFinanceSection(data);
                    })
                    .catch(function(err) {
                        // Fallback aman ke window.GHS_FINANCE_DATA
                        if (window.GHS_FINANCE_DATA) {
                            renderFinanceSection(window.GHS_FINANCE_DATA);
                        }
                    });

                fetch('data/population_stats.json?v=' + Date.now())
                    .then(function(res) {
                        if (!res.ok) throw new Error('HTTP ' + res.status);
                        return res.json();
                    })
                    .then(function(data) {
                        renderPopulasiData(data);
                    })
                    .catch(function() {
                        if (window.GHS_POPULATION_DATA) {
                            renderPopulasiData(window.GHS_POPULATION_DATA);
                        }
                    });

                fetch('data/community_info.json?v=' + Date.now())
                    .then(function(res) {
                        if (!res.ok) throw new Error('HTTP ' + res.status);
                        return res.json();
                    })
                    .then(function(data) {
                        renderCommunityData(data);
                    })
                    .catch(function() {
                        if (window.GHS_COMMUNITY_DATA) {
                            renderCommunityData(window.GHS_COMMUNITY_DATA);
                        }
                    });
            });
        })();

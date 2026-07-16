/* eslint-disable no-console */
import {
  Prisma,
  PrismaClient,
  ListingType,
  SellerType,
  ListingStatus,
  Trade,
  FundiRequestStatus,
  ViewingRequestStatus,
  BuyerLeadStatus,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // ── Admin user ────────────────────────────────────────────────────────────
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@zanzibar.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'admin1234';
  const name = process.env.SEED_ADMIN_NAME ?? 'Platform Admin';
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash, name },
    create: { email, name, passwordHash, role: 'superadmin' },
  });
  console.log(`✔ Admin ready: ${email} (password: ${password})`);

  // ── Fresh sample data ─────────────────────────────────────────────────────
  await prisma.viewingRequest.deleteMany();
  await prisma.buyerLead.deleteMany();
  await prisma.listingPhoto.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.fundiRequest.deleteMany();
  await prisma.fundi.deleteMany();
  await prisma.customer.deleteMany();

  // ── Customer accounts (mobile app) ────────────────────────────────────────
  // A couple of self-service buyer accounts. Their name/phone match some of the
  // sample requests/viewings below, which get linked back via customerId so the
  // "My Requests" screen has data to show.
  const customerPassword = 'customer1234';
  const customerHash = await bcrypt.hash(customerPassword, 10);
  const customerSeed = [
    { name: 'Amina Suleiman', email: 'amina@zanzibar.local', phone: '+255 778 401 220' },
    { name: 'Omar Faki', email: 'omar@zanzibar.local', phone: '+255 712 118 909' },
  ];
  const createdCustomers: Awaited<ReturnType<typeof prisma.customer.create>>[] = [];
  for (const c of customerSeed) {
    createdCustomers.push(
      await prisma.customer.create({ data: { ...c, passwordHash: customerHash } }),
    );
  }
  const customerByName = (name: string) =>
    createdCustomers.find((c) => c.name === name)?.id ?? null;
  console.log(
    `✔ Seeded ${createdCustomers.length} customers (password: ${customerPassword})`,
  );

  const listings: Array<Parameters<typeof prisma.listing.create>[0]['data']> = [
    {
      listingType: ListingType.land,
      title: 'Beachfront plot near Paje lagoon',
      price: 185_000_000,
      priceNegotiable: true,
      area: 'Paje',
      size: '1,200 sqm',
      description:
        'Prime beachfront plot a short walk from Paje village, ideal for a boutique guesthouse. Clean title, road access, and utilities nearby. Popular kitesurfing area with strong rental demand.',
      sellerType: SellerType.owner,
      contactName: 'Hamisi Juma',
      contactPhone: '+255 777 123 456',
      status: ListingStatus.approved,
    },
    {
      listingType: ListingType.house,
      title: '3-bedroom villa with pool in Fumba',
      price: 420_000_000,
      priceNegotiable: false,
      area: 'Fumba',
      size: '3 bed, 2 bath, 260 sqm',
      description:
        'Modern furnished villa in the Fumba peninsula with a private plunge pool, open-plan living, and a walled garden. Secure gated community with 24-hour guard. Move-in ready.',
      sellerType: SellerType.dalali,
      contactName: 'Asha Salim',
      contactPhone: '+255 715 998 220',
      status: ListingStatus.approved,
    },
    {
      listingType: ListingType.house,
      title: 'Renovated Stone Town townhouse',
      price: 310_000_000,
      priceNegotiable: true,
      area: 'Stone Town',
      size: '4 bed, 3 bath',
      description:
        'Characterful three-storey townhouse in the heart of Stone Town, tastefully renovated with original carved doors and a rooftop terrace overlooking the harbour. Walking distance to the seafront.',
      sellerType: SellerType.owner,
      contactName: 'Yusuf Khamis',
      contactPhone: '+255 778 445 010',
      status: ListingStatus.sold,
    },
    {
      listingType: ListingType.land,
      title: 'Agricultural plot in Chwaka',
      price: 62_000_000,
      priceNegotiable: true,
      area: 'Chwaka',
      size: '2 acres',
      description:
        'Fertile two-acre plot suitable for farming or a rural homestead, close to Chwaka bay. Good soil, seasonal water, and quiet surroundings away from the busy coast.',
      sellerType: SellerType.dalali,
      contactName: 'Mwanaidi Ali',
      contactPhone: '+255 713 220 887',
      status: ListingStatus.approved,
    },
    {
      listingType: ListingType.house,
      title: 'Family home in Mbweni',
      price: 155_000_000,
      priceNegotiable: false,
      area: 'Mbweni',
      size: '3 bed, 2 bath, 180 sqm',
      description:
        'Comfortable single-storey family home on a quiet street in Mbweni, with a mature garden, borehole water, and space for a second unit. Fifteen minutes from Stone Town.',
      sellerType: SellerType.owner,
      contactName: 'Said Nassor',
      contactPhone: '+255 776 330 145',
      status: ListingStatus.approved,
    },
    {
      listingType: ListingType.land,
      title: 'Elevated plot with sea view in Nungwi',
      price: 240_000_000,
      priceNegotiable: true,
      area: 'Nungwi',
      size: '900 sqm',
      description:
        'Gently elevated plot on the north coast with uninterrupted sea views, perfect for a holiday home or small development. Fast-growing tourist area with excellent capital-growth potential.',
      sellerType: SellerType.dalali,
      contactName: 'Rehema Bakari',
      contactPhone: '+255 719 660 233',
      status: ListingStatus.approved,
    },
    {
      listingType: ListingType.house,
      title: 'Apartment block, Michenzani',
      price: 98_000_000,
      priceNegotiable: false,
      area: 'Michenzani',
      size: '2 bed, 1 bath',
      description:
        'Well-located two-bedroom apartment in central Michenzani, close to markets, schools, and transport. Solid rental history; ideal first investment.',
      sellerType: SellerType.owner,
      contactName: 'Omar Faki',
      contactPhone: '+255 712 118 909',
      status: ListingStatus.sold,
    },
    {
      listingType: ListingType.land,
      title: 'Corner plot in Bwejuu',
      price: 74_500_000,
      priceNegotiable: true,
      area: 'Bwejuu',
      size: '600 sqm',
      description:
        'Affordable corner plot two hundred metres from Bwejuu beach, on a serviced road. Suitable for a small home or bungalow. Clear boundaries and ready title.',
      sellerType: SellerType.dalali,
      contactName: 'Zainab Haji',
      contactPhone: '+255 717 445 662',
      status: ListingStatus.approved,
    },
  ];

  const createdListings: Awaited<ReturnType<typeof prisma.listing.create>>[] = [];
  for (const data of listings) {
    createdListings.push(await prisma.listing.create({ data }));
  }
  console.log(`✔ Seeded ${listings.length} listings`);

  const listingByTitle = (title: string) => {
    const l = createdListings.find((x) => x.title === title);
    if (!l) throw new Error(`Seed listing not found: ${title}`);
    return l.id;
  };

  const fundis: Array<Parameters<typeof prisma.fundi.create>[0]['data']> = [
    {
      name: 'Juma Rashid',
      trade: Trade.builder,
      area: 'Stone Town',
      phone: '+255 776 201 118',
      yearsExperience: 14,
      notes: 'Specialist in coral-stone and lime plaster restoration for old houses.',
      services: ['Foundation (Msingi)', 'Plastering (Palasta)', 'Blockwork', 'Coral-stone restoration'],
      verified: true,
      verifiedAt: new Date(),
    },
    {
      name: 'Fatma Idd',
      trade: Trade.electrician,
      area: 'Michenzani',
      phone: '+255 715 909 442',
      yearsExperience: 8,
      notes: 'Certified for domestic wiring and solar installations. Reliable and tidy.',
      services: ['House wiring', 'Solar installation', 'Lighting & sockets', 'Inverter & batteries'],
      verified: true,
      verifiedAt: new Date(),
    },
    {
      name: 'Bakari Suleiman',
      trade: Trade.plumber,
      area: 'Mbweni',
      phone: '+255 713 660 771',
      yearsExperience: 11,
      notes: 'Water tanks, boreholes, and full bathroom fit-outs. Own tools and transport.',
      services: ['Bathroom fitting', 'Water tank installation', 'Pipe & leak repair', 'Borehole connection'],
    },
    {
      name: 'Ali Mzee',
      trade: Trade.carpenter,
      area: 'Fumba',
      phone: '+255 778 334 200',
      yearsExperience: 20,
      notes: 'Traditional Zanzibari doors and custom furniture. Excellent finish.',
      services: ['Zanzibari carved doors', 'Custom furniture', 'Window frames', 'Wardrobes & cabinets'],
    },
    {
      name: 'Neema Joseph',
      trade: Trade.painter,
      area: 'Paje',
      phone: '+255 719 112 887',
      yearsExperience: 6,
      notes: 'Interior and exterior; weather-resistant coastal finishes.',
      services: ['Interior painting', 'Exterior painting', 'Waterproof coating', 'Decorative finishes'],
    },
    {
      name: 'Hassan Kombo',
      trade: Trade.builder,
      area: 'Nungwi',
      phone: '+255 712 556 903',
      yearsExperience: 17,
      notes: 'Foundations, block work, and swimming-pool construction.',
      services: ['Foundation (Msingi)', 'Blockwork', 'Concrete slab', 'Swimming pool construction', 'Tiling (Vigae)'],
    },
    {
      name: 'Salma Abdalla',
      trade: Trade.electrician,
      area: 'Chwaka',
      phone: '+255 717 880 145',
      yearsExperience: 5,
      notes: 'Off-grid solar and inverter systems for rural properties.',
      services: ['Off-grid solar', 'Inverter & batteries', 'House wiring'],
    },
    {
      name: 'Khamis Vuai',
      trade: Trade.plumber,
      area: 'Bwejuu',
      phone: '+255 776 445 908',
      yearsExperience: 9,
      notes: 'Guesthouse and hotel plumbing maintenance.',
      services: ['Plumbing maintenance', 'Bathroom fitting', 'Pipe & leak repair'],
    },
    {
      name: 'Mohammed Ame',
      trade: Trade.carpenter,
      area: 'Stone Town',
      phone: '+255 715 300 664',
      yearsExperience: 13,
      notes: 'Roofing, ceilings, and hardwood decking.',
      services: ['Roofing', 'Ceiling installation', 'Hardwood decking'],
    },
  ];

  const createdFundis: Awaited<ReturnType<typeof prisma.fundi.create>>[] = [];
  for (const data of fundis) {
    createdFundis.push(await prisma.fundi.create({ data }));
  }
  console.log(`✔ Seeded ${createdFundis.length} fundis`);

  // Provision mobile-app logins for the two verified fundis so the fundi mode
  // is testable out of the box (fundis never self-register).
  const fundiPassword = 'fundi1234';
  const fundiHash = await bcrypt.hash(fundiPassword, 10);
  const fundiAccounts = [
    { name: 'Juma Rashid', email: 'juma@zanzibar.local' },
    { name: 'Fatma Idd', email: 'fatma@zanzibar.local' },
  ];
  for (const acct of fundiAccounts) {
    const f = createdFundis.find((x) => x.name === acct.name);
    if (f) {
      await prisma.fundi.update({
        where: { id: f.id },
        data: { email: acct.email, passwordHash: fundiHash },
      });
    }
  }
  console.log(
    `✔ Provisioned ${fundiAccounts.length} fundi logins (password: ${fundiPassword})`,
  );

  // ── Fundi requests ──────────────────────────────────────────────────────────
  // Customers request a specific fundi; the fundi accepts/rejects from their app.
  const byName = (name: string) => {
    const f = createdFundis.find((x) => x.name === name);
    if (!f) throw new Error(`Seed fundi not found: ${name}`);
    return f.id;
  };

  const requests: Prisma.FundiRequestUncheckedCreateInput[] = [
    {
      fundiId: byName('Juma Rashid'),
      customerName: 'Amina Suleiman',
      customerPhone: '+255 778 401 220',
      area: 'Stone Town',
      services: ['Plastering (Palasta)', 'Coral-stone restoration'],
      description:
        'Need coral-stone wall repair and lime re-plastering on a heritage house facade before the rainy season.',
      status: FundiRequestStatus.pending,
    },
    {
      fundiId: byName('Fatma Idd'),
      customerName: 'Omar Faki',
      customerPhone: '+255 712 118 909',
      area: 'Michenzani',
      description:
        'Rewire a two-bedroom apartment and install a small rooftop solar kit with inverter and batteries.',
      status: FundiRequestStatus.accepted,
    },
    {
      fundiId: byName('Bakari Suleiman'),
      customerName: 'Zainab Haji',
      customerPhone: '+255 717 445 662',
      area: 'Mbweni',
      description:
        'Full bathroom fit-out for a new guest annexe, including water tank and pump installation.',
      status: FundiRequestStatus.completed,
    },
    {
      fundiId: byName('Ali Mzee'),
      customerName: 'Said Nassor',
      customerPhone: '+255 776 330 145',
      area: 'Fumba',
      description:
        'Commission a pair of traditional carved Zanzibari doors and matching window frames for a villa.',
      status: FundiRequestStatus.pending,
    },
    {
      fundiId: byName('Neema Joseph'),
      customerName: 'Rehema Bakari',
      customerPhone: '+255 719 660 233',
      area: 'Paje',
      description:
        'Repaint the exterior of a beachfront guesthouse with weather-resistant coastal coatings.',
      status: FundiRequestStatus.rejected,
    },
    {
      fundiId: byName('Hassan Kombo'),
      customerName: 'Yusuf Khamis',
      customerPhone: '+255 778 445 010',
      area: 'Nungwi',
      description:
        'Build the foundation and block work for a small swimming pool at a north-coast holiday home.',
      status: FundiRequestStatus.accepted,
    },
    {
      fundiId: byName('Khamis Vuai'),
      customerName: 'Mwanaidi Ali',
      customerPhone: '+255 713 220 887',
      area: 'Bwejuu',
      description:
        'Ongoing plumbing maintenance contract for a ten-room guesthouse; quote monthly visits.',
      status: FundiRequestStatus.cancelled,
    },
    {
      fundiId: byName('Salma Abdalla'),
      customerName: 'Hamisi Juma',
      customerPhone: '+255 777 123 456',
      area: 'Chwaka',
      description:
        'Install an off-grid solar and inverter system for a rural farmhouse with no mains connection.',
      status: FundiRequestStatus.pending,
    },
  ];

  for (const data of requests) {
    const responded =
      data.status === FundiRequestStatus.accepted ||
      data.status === FundiRequestStatus.rejected ||
      data.status === FundiRequestStatus.completed;
    await prisma.fundiRequest.create({
      data: {
        ...data,
        customerId: customerByName(data.customerName),
        respondedAt: responded ? new Date() : null,
      },
    });
  }
  console.log(`✔ Seeded ${requests.length} fundi requests`);

  // ── Viewing requests (buyers asking to see a property) ──────────────────────
  const day = (n: number, hour = 10) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  const viewings: Prisma.ViewingRequestUncheckedCreateInput[] = [
    {
      listingId: listingByTitle('Beachfront plot near Paje lagoon'),
      customerName: 'Amina Suleiman',
      customerPhone: '+255 778 401 220',
      preferredDate: day(2, 11),
      notes: 'Prefers a weekend viewing; bringing a surveyor.',
      status: ViewingRequestStatus.pending,
    },
    {
      listingId: listingByTitle('3-bedroom villa with pool in Fumba'),
      customerName: 'Omar Faki',
      customerPhone: '+255 712 118 909',
      preferredDate: day(1, 15),
      scheduledDate: day(3, 15),
      notes: 'Confirmed for a mid-afternoon slot.',
      status: ViewingRequestStatus.scheduled,
    },
    {
      listingId: listingByTitle('Elevated plot with sea view in Nungwi'),
      customerName: 'Rehema Bakari',
      customerPhone: '+255 719 660 233',
      preferredDate: day(-4, 9),
      scheduledDate: day(-2, 9),
      status: ViewingRequestStatus.completed,
    },
    {
      listingId: listingByTitle('Family home in Mbweni'),
      customerName: 'Said Nassor',
      customerPhone: '+255 776 330 145',
      preferredDate: day(5, 16),
      status: ViewingRequestStatus.pending,
    },
    {
      listingId: listingByTitle('Corner plot in Bwejuu'),
      customerName: 'Zainab Haji',
      customerPhone: '+255 717 445 662',
      preferredDate: day(-1, 12),
      status: ViewingRequestStatus.cancelled,
    },
  ];

  for (const data of viewings) {
    await prisma.viewingRequest.create({
      data: { ...data, customerId: customerByName(data.customerName) },
    });
  }
  console.log(`✔ Seeded ${viewings.length} viewing requests`);

  // ── Buyer leads (what buyers are looking for) ───────────────────────────────
  const leads: Prisma.BuyerLeadUncheckedCreateInput[] = [
    {
      listingType: ListingType.land,
      customerName: 'Amina Suleiman',
      customerPhone: '+255 778 401 220',
      areaPreference: 'Paje',
      budgetMin: 100_000_000,
      budgetMax: 200_000_000,
      sizePreference: '800–1,200 sqm beachfront',
      notes: 'Looking for a plot to build a small guesthouse.',
      status: BuyerLeadStatus.new,
    },
    {
      listingType: ListingType.house,
      customerName: 'Grace Mushi',
      customerPhone: '+255 786 220 114',
      areaPreference: 'Fumba',
      budgetMin: 300_000_000,
      budgetMax: 500_000_000,
      sizePreference: '3 bed, pool',
      notes: 'Cash buyer, flexible on timing.',
      status: BuyerLeadStatus.new,
    },
    {
      listingType: ListingType.land,
      customerName: 'Tariq Nassor',
      customerPhone: '+255 713 550 908',
      areaPreference: 'Paje or Bwejuu',
      budgetMax: 200_000_000,
      sizePreference: '600–1,200 sqm',
      notes: 'Wants beachfront or sea view for a guesthouse.',
      status: BuyerLeadStatus.matched,
    },
    {
      listingType: ListingType.house,
      customerName: 'Lubna Said',
      customerPhone: '+255 778 909 233',
      areaPreference: 'Stone Town',
      budgetMin: 250_000_000,
      sizePreference: '4 bed townhouse',
      status: BuyerLeadStatus.contacted,
    },
    {
      listingType: ListingType.land,
      customerName: 'Peter Kimaro',
      customerPhone: '+255 715 118 442',
      areaPreference: 'Chwaka',
      budgetMin: 40_000_000,
      budgetMax: 80_000_000,
      notes: 'Agricultural use.',
      status: BuyerLeadStatus.closed,
    },
  ];

  for (const data of leads) {
    await prisma.buyerLead.create({
      data: { ...data, customerId: customerByName(data.customerName) },
    });
  }
  console.log(`✔ Seeded ${leads.length} buyer leads`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('✔ Seed complete');
  })
  .catch(async (e) => {
    console.error('Seed failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });

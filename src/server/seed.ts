import { prisma } from "./db";

async function seed() {
  const existing = await prisma.setting.findFirst();
  if (!existing) {
    await prisma.setting.create({
      data: {
        title: "Laptop Deal",
        subtitle: "Limited Time Offer",
        description:
          "High-performance laptops with amazing specs at unbeatable prices! Limited stock available.",
        contactPhone: "+20 100 777 0281",
        whatsappLink: "https://wa.me/201007770281",
        tiktokLink: "https://www.tiktok.com/@hebaish1",
        instagramLink: "https://www.instagram.com/bghdad.store/",
        facebookLink: "https://www.facebook.com/baghdad.laptop",
      },
    });
    console.log("Default settings created");
  }

  const laptopCount = await prisma.laptop.count();
  if (laptopCount === 0) {
    const laptop1 = await prisma.laptop.create({
      data: {
        name: "Dell Latitude 5490",
        image: "/uploads/laptop-dell.png",
        price: "2000 EGP",
        cpu: "Intel Core i7-8650U (8th Gen, up to 4.2GHz)",
        ram: "16GB DDR4 2400MHz",
        storage: "512GB NVMe SSD",
        gpu: "Intel UHD Graphics 620",
        screen: '14" FHD (1920x1080) Anti-Glare',
        description:
          "Business-class laptop with excellent build quality and all-day battery life.",
        isActive: true,
        sortOrder: 0,
      },
    });

    await prisma.image.create({
      data: {
        path: "/uploads/laptop-dell.png",
        isActive: true,
        laptopId: laptop1.id,
      },
    });

    const laptop2 = await prisma.laptop.create({
      data: {
        name: "HP Pavilion 15",
        image: "/uploads/laptop-dell.png",
        price: "2500 EGP",
        cpu: "AMD Ryzen 5 5500U (6 Cores, up to 4.0GHz)",
        ram: "8GB DDR4 3200MHz",
        storage: "256GB NVMe SSD",
        gpu: "AMD Radeon Graphics",
        screen: '15.6" FHD IPS Micro-Edge',
        description:
          "Sleek design with powerful AMD performance for everyday computing.",
        isActive: true,
        sortOrder: 1,
      },
    });

    await prisma.image.create({
      data: {
        path: "/uploads/laptop-dell.png",
        isActive: true,
        laptopId: laptop2.id,
      },
    });

    const laptop3 = await prisma.laptop.create({
      data: {
        name: "Lenovo ThinkPad E14",
        image: "/uploads/laptop-dell.png",
        price: "3000 EGP",
        cpu: "Intel Core i5-1135G7 (11th Gen, up to 4.2GHz)",
        ram: "16GB DDR4 3200MHz",
        storage: "1TB NVMe SSD",
        gpu: "NVIDIA MX450 2GB GDDR5",
        screen: '14" FHD IPS 300nits',
        description:
          "Professional-grade laptop with dedicated graphics for creative work.",
        isActive: true,
        sortOrder: 2,
      },
    });

    await prisma.image.create({
      data: {
        path: "/uploads/laptop-dell.png",
        isActive: true,
        laptopId: laptop3.id,
      },
    });

    console.log("3 laptops seeded");
  }

  console.log("Seed complete");
}

seed()
  .catch(console.error)
  .finally(() => process.exit(0));

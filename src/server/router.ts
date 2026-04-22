import { z } from 'zod';
import { router, publicProcedure } from './trpc';
import { prisma } from './db';

const MAX_MAIN = parseInt(process.env.MAX_MAIN || '150');
const MAX_SPARE = parseInt(process.env.MAX_SPARE || '20');

export const appRouter = router({
  // ===== RESERVATIONS =====
  createReservation: publicProcedure
    .input(
      z.object({
        name: z.string().min(3, 'Name must be at least 3 characters'),
        phone: z.string().min(5, 'Phone must be at least 5 characters'),
        laptopName: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const nameWords = input.name.trim().split(/\s+/);
      if (nameWords.length < 3) {
        throw new Error('Name must contain at least 3 words');
      }

      const existing = await prisma.reservation.findUnique({
        where: { phone: input.phone },
      });
      if (existing) {
        throw new Error('Phone number already registered');
      }

      const mainCount = await prisma.reservation.count({
        where: { type: 'main' },
      });

      if (mainCount >= MAX_MAIN) {
        const spareCount = await prisma.reservation.count({
          where: { type: 'spare' },
        });
        if (spareCount >= MAX_SPARE) {
          throw new Error('Sold Out! All spots are filled.');
        }
        const reservation = await prisma.reservation.create({
          data: {
            name: input.name,
            phone: input.phone,
            type: 'spare',
            queueNumber: spareCount + 1,
          },
        });
        return { ...reservation, message: 'You have been added to the spare list!' };
      }

      const reservation = await prisma.reservation.create({
        data: {
          name: input.name,
          phone: input.phone,
          type: 'main',
          queueNumber: mainCount + 1,
        },
      });
      return { ...reservation, message: 'Reservation successful!' };
    }),

  getReservations: publicProcedure
    .input(
      z.object({
        search: z.string().optional(),
        type: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      const where: any = {};
      if (input?.type) where.type = input.type;
      if (input?.search) {
        where.OR = [
          { name: { contains: input.search } },
          { phone: { contains: input.search } },
        ];
      }
      return prisma.reservation.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });
    }),

  deleteReservation: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return prisma.reservation.delete({ where: { id: input.id } });
    }),

  promoteReservation: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const mainCount = await prisma.reservation.count({
        where: { type: 'main' },
      });
      if (mainCount >= MAX_MAIN) {
        throw new Error('Main list is already full');
      }
      return prisma.reservation.update({
        where: { id: input.id },
        data: {
          type: 'main',
          queueNumber: mainCount + 1,
        },
      });
    }),

  getStats: publicProcedure.query(async () => {
    const mainCount = await prisma.reservation.count({ where: { type: 'main' } });
    const spareCount = await prisma.reservation.count({ where: { type: 'spare' } });
    return { mainCount, spareCount, maxMain: MAX_MAIN, maxSpare: MAX_SPARE };
  }),

  // ===== LAPTOPS =====
  getLaptops: publicProcedure.query(async () => {
    return prisma.laptop.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: { images: true },
    });
  }),

  getAllLaptops: publicProcedure.query(async () => {
    return prisma.laptop.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { images: true },
    });
  }),

  createLaptop: publicProcedure
    .input(
      z.object({
        name: z.string().min(1),
        image: z.string(),
        price: z.string(),
        cpu: z.string(),
        ram: z.string(),
        storage: z.string(),
        gpu: z.string(),
        screen: z.string(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const count = await prisma.laptop.count();
      return prisma.laptop.create({
        data: { ...input, sortOrder: count },
      });
    }),

  updateLaptop: publicProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        image: z.string().optional(),
        price: z.string().optional(),
        cpu: z.string().optional(),
        ram: z.string().optional(),
        storage: z.string().optional(),
        gpu: z.string().optional(),
        screen: z.string().optional(),
        description: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      return prisma.laptop.update({ where: { id }, data });
    }),

  deleteLaptop: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return prisma.laptop.delete({ where: { id: input.id } });
    }),

  // ===== IMAGES =====
  getImages: publicProcedure.query(async () => {
    return prisma.image.findMany({
      orderBy: { createdAt: 'desc' },
      include: { laptop: { select: { name: true } } },
    });
  }),

  getActiveImages: publicProcedure.query(async () => {
    return prisma.image.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }),

  addImage: publicProcedure
    .input(z.object({ path: z.string(), laptopId: z.number().optional() }))
    .mutation(async ({ input }) => {
      return prisma.image.create({
        data: { path: input.path, isActive: true, laptopId: input.laptopId },
      });
    }),

  deleteImage: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return prisma.image.delete({ where: { id: input.id } });
    }),

  toggleImage: publicProcedure
    .input(z.object({ id: z.number(), isActive: z.boolean() }))
    .mutation(async ({ input }) => {
      return prisma.image.update({
        where: { id: input.id },
        data: { isActive: input.isActive },
      });
    }),

  assignImageToLaptop: publicProcedure
    .input(z.object({ imageId: z.number(), laptopId: z.number() }))
    .mutation(async ({ input }) => {
      return prisma.image.update({
        where: { id: input.imageId },
        data: { laptopId: input.laptopId },
      });
    }),

  // ===== SETTINGS =====
  getSettings: publicProcedure.query(async () => {
    const settings = await prisma.setting.findFirst();
    if (!settings) {
      return prisma.setting.create({
        data: {
          title: 'Laptop Deal',
          subtitle: 'Limited Time Offer',
          description: 'High-performance laptop with amazing specs at an unbeatable price!',
          contactPhone: '+20 123 456 7890',
          whatsappLink: 'https://wa.me/201234567890',
        },
      });
    }
    return settings;
  }),

  updateSettings: publicProcedure
    .input(
      z.object({
        title: z.string().optional(),
        subtitle: z.string().optional(),
        description: z.string().optional(),
        contactPhone: z.string().optional(),
        whatsappLink: z.string().optional(),
        tiktokLink: z.string().optional(),
        instagramLink: z.string().optional(),
        facebookLink: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const settings = await prisma.setting.findFirst();
      if (!settings) {
        return prisma.setting.create({ data: input });
      }
      return prisma.setting.update({
        where: { id: settings.id },
        data: input,
      });
    }),

  // ===== ADMIN =====
  verifyAdmin: publicProcedure
    .input(z.object({ password: z.string() }))
    .mutation(async ({ input }) => {
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
      if (input.password === adminPassword) {
        return { success: true, token: 'admin-token-' + Date.now() };
      }
      throw new Error('Invalid password');
    }),
});

export type AppRouter = typeof appRouter;

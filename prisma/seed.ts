import { PrismaClient, PermissionAction } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Define resources (pages/entities) in the system - ONLY CORE RESOURCES
  const resources = [
    'cms',
    'asset-library',
    'users',
    'settings',
  ]

  // Define all possible actions
  const allActions: PermissionAction[] = [
    PermissionAction.VIEW,
    PermissionAction.CREATE,
    PermissionAction.EDIT,
    PermissionAction.DELETE,
    PermissionAction.EXPORT,
    PermissionAction.GENERATE_REPORT,
  ]

  // 1. Create User Levels (Roles)
  console.log('📝 Creating user levels...')

  const siteAdmin = await prisma.userLevel.upsert({
    where: { name: 'Site Admin' },
    update: {},
    create: {
      name: 'Site Admin',
      description: 'Full system access with all permissions',
      isSystemLevel: true,
    },
  })

  const schoolAdmin = await prisma.userLevel.upsert({
    where: { name: 'School Admin' },
    update: {},
    create: {
      name: 'School Admin',
      description: 'Administrator with broad permissions',
      isSystemLevel: true,
    },
  })

  const teacher = await prisma.userLevel.upsert({
    where: { name: 'Teacher' },
    update: {},
    create: {
      name: 'Teacher',
      description: 'Limited administrative access',
      isSystemLevel: true,
    },
  })

  const alumniLevel = await prisma.userLevel.upsert({
    where: { name: 'Alumni' },
    update: {},
    create: {
      name: 'Alumni',
      description: 'Read-only access',
      isSystemLevel: true,
    },
  })

  const guardianLevel = await prisma.userLevel.upsert({
    where: { name: 'Guardian' },
    update: {},
    create: {
      name: 'Guardian',
      description: 'Limited access',
      isSystemLevel: true,
    },
  })

  console.log('✅ User levels created')

  // 2. Create Permissions for Site Admin (ALL permissions)
  console.log('📝 Creating Site Admin permissions...')

  // Delete existing permissions for this level to avoid duplicates
  await prisma.permission.deleteMany({
    where: { userLevelId: siteAdmin.id },
  })

  const siteAdminPermissions = resources.flatMap((resource) =>
    allActions.map((action) => ({
      userLevelId: siteAdmin.id,
      resource,
      action,
    }))
  )

  await prisma.permission.createMany({
    data: siteAdminPermissions,
    skipDuplicates: true,
  })

  console.log('✅ Site Admin permissions created')

  // 3. Create Permissions for School Admin
  console.log('📝 Creating School Admin permissions...')

  await prisma.permission.deleteMany({
    where: { userLevelId: schoolAdmin.id },
  })

  const schoolAdminResources = [
    'cms',
    'asset-library',
  ]

  const schoolAdminPermissions = schoolAdminResources.flatMap((resource) =>
    allActions.map((action) => ({
      userLevelId: schoolAdmin.id,
      resource,
      action,
    }))
  )

  // School admin can only VIEW users and settings, not modify
  schoolAdminPermissions.push(
    { userLevelId: schoolAdmin.id, resource: 'users', action: PermissionAction.VIEW },
    { userLevelId: schoolAdmin.id, resource: 'settings', action: PermissionAction.VIEW },
    { userLevelId: schoolAdmin.id, resource: 'settings', action: PermissionAction.EDIT }
  )

  await prisma.permission.createMany({
    data: schoolAdminPermissions,
    skipDuplicates: true,
  })

  console.log('✅ School Admin permissions created')

  // 4. Create Permissions for Teacher
  console.log('📝 Creating Teacher permissions...')

  await prisma.permission.deleteMany({
    where: { userLevelId: teacher.id },
  })

  const teacherPermissions = [
    // CMS - VIEW only
    { userLevelId: teacher.id, resource: 'cms', action: PermissionAction.VIEW },

    // Settings - VIEW, EDIT (own profile)
    { userLevelId: teacher.id, resource: 'settings', action: PermissionAction.VIEW },
    { userLevelId: teacher.id, resource: 'settings', action: PermissionAction.EDIT },
  ]

  await prisma.permission.createMany({
    data: teacherPermissions,
    skipDuplicates: true,
  })

  console.log('✅ Teacher permissions created')

  // 5. Create Permissions for Alumni
  console.log('📝 Creating Alumni permissions...')

  await prisma.permission.deleteMany({
    where: { userLevelId: alumniLevel.id },
  })

  const alumniPermissions = [
    // Settings - VIEW, EDIT (own profile)
    { userLevelId: alumniLevel.id, resource: 'settings', action: PermissionAction.VIEW },
    { userLevelId: alumniLevel.id, resource: 'settings', action: PermissionAction.EDIT },
  ]

  await prisma.permission.createMany({
    data: alumniPermissions,
    skipDuplicates: true,
  })

  console.log('✅ Alumni permissions created')

  // 6. Create Permissions for Guardian
  console.log('📝 Creating Guardian permissions...')

  await prisma.permission.deleteMany({
    where: { userLevelId: guardianLevel.id },
  })

  const guardianPermissions = [
    // Settings - VIEW, EDIT (own profile)
    { userLevelId: guardianLevel.id, resource: 'settings', action: PermissionAction.VIEW },
    { userLevelId: guardianLevel.id, resource: 'settings', action: PermissionAction.EDIT },
  ]

  await prisma.permission.createMany({
    data: guardianPermissions,
    skipDuplicates: true,
  })

  console.log('✅ Guardian permissions created')

  // 7. Create initial admin UserProfile
  console.log('📝 Creating initial admin user profile...')

  // TODO: After creating your Supabase account and first user:
  // 1. Go to Supabase dashboard > Authentication > Users
  // 2. Copy your user's UUID
  // 3. Replace 'UPDATE-WITH-YOUR-SUPABASE-USER-ID' with your UUID
  // 4. Update the email below to match your Supabase user email
  // 5. Run: bun run db:seed

  const adminSupabaseId = 'UPDATE-WITH-YOUR-SUPABASE-USER-ID'

  // Check if admin user already exists
  const existingAdmin = await prisma.userProfile.findUnique({
    where: { supabaseId: adminSupabaseId },
  })

  if (!existingAdmin && adminSupabaseId !== 'UPDATE-WITH-YOUR-SUPABASE-USER-ID') {
    await prisma.userProfile.create({
      data: {
        supabaseId: adminSupabaseId,
        email: 'your-email@example.com', // Update this to your actual admin email
        firstName: 'Admin',
        lastName: 'User',
        userLevelId: siteAdmin.id,
        status: 'ACTIVE',
      },
    })
    console.log('✅ Initial admin user profile created')
  } else if (adminSupabaseId === 'UPDATE-WITH-YOUR-SUPABASE-USER-ID') {
    console.log('⚠️  Please update the adminSupabaseId in prisma/seed.ts with your Supabase user UUID')
  } else {
    console.log('ℹ️  Admin user profile already exists')
  }

  console.log('🎉 Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

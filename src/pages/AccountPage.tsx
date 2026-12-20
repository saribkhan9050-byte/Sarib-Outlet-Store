import React, {useEffect, useMemo, useState} from 'react';
import {LogOut, MapPin, Package, Plus, Shield, Trash2, User as UserIcon} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {SavedAddress} from '../types';
import {ProductCard} from '../components/ProductCard';
import {formatPkr} from '../utils/format';

export const AccountPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    userAccount,
    privateProfile,
    userOrders,
    products,
    wishlistIds,
    loginWithGoogle,
    logout,
    saveProfileInfo,
    navigate,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'profile' | 'addresses' | 'wishlist'>('orders');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [saving, setSaving] = useState(false);

  const [newLabel, setNewLabel] = useState('Home');
  const [newRecipient, setNewRecipient] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPostal, setNewPostal] = useState('');

  useEffect(() => {
    if (userAccount) setDisplayName(userAccount.displayName || '');
    if (privateProfile) {
      setPhone(privateProfile.phone || '');
      setAddresses(privateProfile.savedAddresses || []);
    }
  }, [userAccount, privateProfile]);

  const wishlistProducts = useMemo(() => {
    return products.filter((p) => wishlistIds.includes(p.id));
  }, [products, wishlistIds]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfileInfo(displayName, phone, addresses);
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const added: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: newLabel.trim() || 'Home',
      recipientName: newRecipient.trim(),
      phone: newPhone.trim(),
      address: newStreet.trim(),
      city: newCity.trim(),
      postalCode: newPostal.trim(),
    };
    const next = [...addresses, added].slice(0, 10);
    setAddresses(next);
    setSaving(true);
    try {
      await saveProfileInfo(displayName || user?.displayName || 'Client', phone, next);
      setNewRecipient('');
      setNewPhone('');
      setNewStreet('');
      setNewCity('');
      setNewPostal('');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const next = addresses.filter((a) => a.id !== id);
    setAddresses(next);
    await saveProfileInfo(displayName || user?.displayName || 'Client', phone, next);
  };

  if (!authReady) {
    return (
      <main className="min-h-[65vh] flex items-center justify-center bg-[#000000]">
        <p className="text-sm text-[#A3A3A3]">Loading your account...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="bg-[#000000] text-white min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[#141414] border border-white/15 p-8 sm:p-10 text-center space-y-6">
          <UserIcon className="w-10 h-10 mx-auto text-[#D4D4D4]" strokeWidth={1.25} />
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">SO Store Client Portal</p>
            <h1 className="font-display text-4xl font-medium">Sign In or Create Account</h1>
            <p className="text-sm text-[#A3A3A3] leading-relaxed">
              Access your order history, saved Pakistani delivery addresses, and curated wishlist across devices.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loginWithGoogle()}
            className="w-full py-4 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#000000] text-white min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Account Header */}
        <div className="bg-[#141414] border border-white/10 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">Client Account</p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium">
              {userAccount?.displayName || user.displayName || 'Valued Client'}
            </h1>
            <p className="text-sm text-[#A3A3A3]">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                <Shield className="w-4 h-4" /> Open Admin Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-2 px-5 py-3 border border-white/25 text-xs uppercase tracking-[0.16em] text-white hover:bg-[#262626] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {[
            {id: 'orders', label: `Orders (${userOrders.length})`},
            {id: 'addresses', label: `Saved Addresses (${addresses.length})`},
            {id: 'profile', label: 'Personal Information'},
            {id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`},
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-5 py-2.5 text-xs uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-white text-[#000000] font-semibold'
                  : 'bg-[#141414] border border-white/15 text-[#A3A3A3] hover:text-white hover:border-white/30'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Orders */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {userOrders.length === 0 ? (
              <div className="bg-[#141414] border border-white/10 p-12 text-center space-y-4">
                <Package className="w-9 h-9 mx-auto text-[#A3A3A3]" strokeWidth={1.25} />
                <h2 className="font-display text-2xl">No orders placed yet</h2>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="px-6 py-3 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              userOrders.map((ord) => (
                <div key={ord.id} className="bg-[#141414] border border-white/10 p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div>
                      <p className="font-mono-num text-sm font-semibold">{ord.orderNumber}</p>
                      <p className="text-xs text-[#A3A3A3] mt-0.5">
                        {ord.city} <span aria-hidden="true">·</span> {ord.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs uppercase tracking-[0.14em] font-semibold text-[#D4D4D4]">
                        {ord.status}
                      </span>
                      <span className="text-base font-semibold tabular-nums">
                        {formatPkr(ord.totalPkr)}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs text-[#A3A3A3]">
                    {ord.items.map((item, idx) => (
                      <div key={idx} className="p-3 bg-[#1A1A1A] border border-white/10">
                        <p className="font-medium text-white">{item.name}</p>
                        <p className="mt-1">
                          Size {item.size} · {item.color} · Qty {item.quantity} ·{' '}
                          <span className="tabular-nums">{formatPkr(item.unitPricePkr)}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab: Profile */}
        {tab === 'profile' && (
          <form
            onSubmit={(e) => void handleSaveProfile(e)}
            className="max-w-xl bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl font-medium">Personal Details</h2>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-[#111111] border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email || ''}
                className="w-full border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#A3A3A3]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                Pakistani Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="w-full bg-[#111111] border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Information'}
            </button>
          </form>
        )}

        {/* Tab: Addresses */}
        {tab === 'addresses' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-display text-2xl font-medium">Saved Delivery Addresses</h2>
              {addresses.length === 0 ? (
                <div className="bg-[#141414] border border-white/10 p-8 text-sm text-[#A3A3A3]">
                  No saved addresses yet. Add one for faster Cash on Delivery checkout.
                </div>
              ) : (
                addresses.map((addr) => (
                  <div key={addr.id} className="bg-[#141414] border border-white/10 p-5 flex justify-between gap-4">
                    <div className="space-y-1 text-sm">
                      <p className="text-xs uppercase tracking-[0.14em] font-semibold text-[#D4D4D4] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> {addr.label}
                      </p>
                      <p className="font-semibold text-white">{addr.recipientName}</p>
                      <p className="text-[#A3A3A3]">{addr.address}</p>
                      <p className="text-[#A3A3A3]">
                        {addr.city}{addr.postalCode ? `, ${addr.postalCode}` : ''} · {addr.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="text-[#A3A3A3] hover:text-red-400 p-2 h-fit cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={(e) => void handleAddAddress(e)}
              className="lg:col-span-6 bg-[#141414] border border-white/10 p-6 space-y-4 h-fit"
            >
              <h3 className="font-display text-2xl font-medium flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D4D4D4]" /> Add New Address
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Label (Home / Office)"
                  className="bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
                <input
                  type="text"
                  required
                  value={newRecipient}
                  onChange={(e) => setNewRecipient(e.target.value)}
                  placeholder="Recipient Name"
                  className="bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
              </div>
              <input
                type="tel"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="Phone (e.g. 0300-1234567)"
                className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />
              <input
                type="text"
                required
                value={newStreet}
                onChange={(e) => setNewStreet(e.target.value)}
                placeholder="Complete Street Address"
                className="w-full bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="City"
                  className="bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
                <input
                  type="text"
                  maxLength={20}
                  value={newPostal}
                  onChange={(e) => setNewPostal(e.target.value)}
                  placeholder="Postal Code (Optional)"
                  className="bg-[#111111] border border-white/20 px-3 py-2.5 text-sm text-white placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors cursor-pointer"
              >
                Save Delivery Address
              </button>
            </form>
          </div>
        )}

        {/* Tab: Wishlist */}
        {tab === 'wishlist' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistProducts.length === 0 ? (
              <p className="text-sm text-[#A3A3A3] col-span-full">Your wishlist is empty.</p>
            ) : (
              wishlistProducts.map((p) => <ProductCard key={p.id} product={p} />)
            )}
          </div>
        )}
      </div>
    </main>
  );
};

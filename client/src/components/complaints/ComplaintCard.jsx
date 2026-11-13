import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import SLACountdownBadge from './SLACountdownBadge';
import {
  MapPin,
  Calendar,
  User,
  Star,
  Image as ImageIcon,
  ArrowRight,
  Cpu,
  Edit3,
  Trash2,
  Loader2,
} from 'lucide-react';

export default function ComplaintCard({ complaint, onEdit, onDelete, actionLoading }) {
  const {
    _id,
    title,
    description,
    category,
    priority,
    status,
    location,
    image,
    equipment,
    assignedTo,
    createdBy,
    slaDueAt,
    resolvedAt,
    rating,
    createdAt,
  } = complaint;

  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4">
      {/* Top Header: Category, Priority, Status */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              {category}
            </span>
            <PriorityBadge priority={priority} />
          </div>
          <StatusBadge status={status} />
        </div>

        {/* Title & Description snippet */}
        <div>
          <Link
            to={`/complaints/${_id}`}
            className="text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1 block"
          >
            {title}
          </Link>
          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {/* Meta Information: Location & Equipment */}
      <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600">
        <div className="flex items-center justify-between">
          <span className="flex items-center text-slate-700 font-medium">
            <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
            {location?.building}, {location?.room}
          </span>
          <SLACountdownBadge
            slaDueAt={slaDueAt}
            status={status}
            resolvedAt={resolvedAt}
          />
        </div>

        {equipment && (
          <div className="flex items-center text-[11px] text-indigo-700 bg-indigo-50/60 px-2 py-1 rounded-md border border-indigo-100">
            <Cpu className="w-3 h-3 mr-1" />
            <span>Equipment: {equipment.name} ({equipment.serialNo})</span>
          </div>
        )}

        {rating && (
          <div className="flex items-center text-amber-500 text-xs font-semibold">
            <div className="flex mr-1.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                  }`}
                />
              ))}
            </div>
            <span>{rating}.0 Rating</span>
          </div>
        )}
      </div>

      {/* Footer: Date, Assignee / Creator, & Details Button */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center">
          <Calendar className="w-3 h-3 mr-1" />
          {formattedDate}
        </span>

        <div className="flex items-center space-x-2">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(complaint)}
              disabled={Boolean(actionLoading)}
              className="inline-flex items-center rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Edit3 className="mr-1 h-3 w-3" />
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(complaint)}
              disabled={Boolean(actionLoading)}
              className="inline-flex items-center rounded-lg border border-red-100 px-2 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading === 'delete' ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Trash2 className="mr-1 h-3 w-3" />}
              Delete
            </button>
          )}
          {image && (
            <span className="flex items-center text-slate-500" title="Photo attached">
              <ImageIcon className="w-3.5 h-3.5 mr-0.5 text-slate-400" />
              Photo
            </span>
          )}

          <Link
            to={`/complaints/${_id}`}
            className="inline-flex items-center text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            View Details <ArrowRight className="w-3 h-3 ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}

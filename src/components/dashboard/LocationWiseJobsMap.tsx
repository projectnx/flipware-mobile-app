import { useEffect, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ChevronDown, Filter, MapPin } from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import SearchControl from "../Model/SearchControl";
import { apiService } from "../../services/api";

type JobGeo = {
  id?: string | number;
  jobNumber?: string | number;
  title?: string;
  description?: string;
  location?: string;
  latitude?: number | string;
  longitude?: number | string;
  priorityName?: string;
  statusName?: string;
  categoryName?: string;
  clientName?: string;
  customerName?: string;
  vendorName?: string;
  assignedUserName?: string;
};

type Priority = {
  id: string | number;
  name: string;
};

const markerColors: Record<string, string> = {
  Critical: "#DC2626",
  High: "#F97316",
  Medium: "#EAB308",
  Low: "#16A34A",
};

const createPriorityIcon = (priority?: string) =>
  L.divIcon({
    className: "",
    html: `<span style="display:block;width:20px;height:20px;border:3px solid #fff;border-radius:9999px;background:${markerColors[priority || ""] || "#2563EB"};box-shadow:0 2px 8px rgba(15,23,42,.35)"></span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -12],
  });

const LocationWiseJobsMap = () => {
  const [jobs, setJobs] = useState<JobGeo[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [priorityFilter, setPriorityFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadPriorities = async () => {
      try {
        const response = await apiService.getJobpriorities();
        const options = Array.isArray(response) ? response : response?.data || [];
        if (active) setPriorities(options);
      } catch (error: any) {
        console.error("Error fetching job priorities:", error.message || error);
      }
    };

    loadPriorities();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadJobs = async () => {
      setLoading(true);
      try {
        const filters: Record<string, string> = {};
        if (priorityFilter) filters.Priority = priorityFilter;
        const response = await apiService.getJobGeos(filters);
        if (active) setJobs(response?.data || []);
      } catch (error: any) {
        console.error("Error fetching job locations:", error.message || error);
        if (active) setJobs([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadJobs();

    return () => {
      active = false;
    };
  }, [priorityFilter]);

  const jobsWithLocation = jobs.filter((job) => {
    const latitude = Number(job.latitude);
    const longitude = Number(job.longitude);

    return (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    );
  });

  return (
    <section className="relative z-0 isolate mt-4 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="flex flex-col gap-3 border-b border-gray-200 p-3 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-blue-600" />
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            Location wise Jobs
          </h3>
        </div>

        <div className="w-full sm:w-[210px]">
          <div className="relative rounded-[16px] border border-gray-300 bg-gray-50 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/20 dark:border-gray-700 dark:bg-gray-800">
            <label
              htmlFor="location-priority-filter"
              className="absolute -top-2 left-12 bg-white px-1 text-[11px] font-medium text-gray-500 dark:bg-gray-900 dark:text-gray-300"
            >
              Priority
            </label>

            <div className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center">
              <Filter className="h-5 w-5 text-blue-600" />
            </div>

            <select
              id="location-priority-filter"
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              className="h-14 w-full appearance-none rounded-[16px] bg-transparent pl-12 pr-11 pt-1 text-[15px] font-medium text-gray-900 outline-none dark:text-gray-100"
            >
              <option value="">All Priority</option>
              {priorities.map((priority) => (
                <option key={priority.id} value={priority.id}>
                  {priority.name}
                </option>
              ))}
            </select>

            <div className="pointer-events-none absolute inset-y-0 right-0 flex w-11 items-center justify-center">
              <ChevronDown className="h-5 w-5 text-gray-500 dark:text-gray-300" />
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-0 isolate h-[360px] w-full lg:h-[460px]">
        <MapContainer
          center={[20, 0]}
          zoom={2}
          minZoom={2}
          preferCanvas
          attributionControl={false}
          className="z-0 h-full w-full"
        >
          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
          <TileLayer url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" />
          <SearchControl />

          {jobsWithLocation.map((job, index) => (
            <Marker
              key={job.id ?? `${job.jobNumber}-${job.latitude}-${job.longitude}-${index}`}
              position={[Number(job.latitude), Number(job.longitude)]}
              icon={createPriorityIcon(job.priorityName)}
            >
              <Popup>
                <div className="w-[230px] max-w-[calc(100vw-4rem)] sm:w-[250px] text-sm">
                  <h4 className="font-semibold text-gray-900">
                    {job.title || "Job location"}
                  </h4>
                  <p className="mt-1 text-xs text-gray-500">
                    {job.location || "Location unavailable"}
                  </p>
                  <p className="mt-2 line-clamp-3 text-xs text-gray-600">
                    {job.description || "No description available"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-full bg-orange-100 px-2 py-1 text-orange-700">
                      {job.priorityName || "No priority"}
                    </span>
                    <span className="rounded-full bg-blue-100 px-2 py-1 text-blue-700">
                      {job.statusName || "No status"}
                    </span>
                  </div>
                  {(job.clientName || job.customerName || job.vendorName || job.assignedUserName) && (
                    <p className="mt-3 border-t border-gray-200 pt-2 text-xs text-gray-600">
                      {job.clientName || job.customerName || job.vendorName || job.assignedUserName}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {loading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 dark:bg-gray-900/70">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        )}

        {!loading && jobsWithLocation.length === 0 && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/40 text-sm font-medium text-gray-500 dark:bg-gray-900/40 dark:text-gray-300">
            No location wise jobs found
          </div>
        )}
      </div>
    </section>
  );
};

export default LocationWiseJobsMap;
